import {
  Component,
  TemplateRef,
  ViewChild,
  OnInit,
  ChangeDetectionStrategy,
  OnDestroy,
  ChangeDetectorRef,
  EventEmitter,
} from '@angular/core';
import { NbDialogRef, NbDialogService } from '@nebular/theme';
import { NotificationService } from '../../@core/mock/notification';
import { ArDetails } from '../../@core/data/ar-details';
import { Router } from '@angular/router';
import { StorageService } from '../../@core/utils/storage.service';
import { CommonFunctions } from '../../@core/data/common';
import Echo, { Channel } from 'laravel-echo';
import { take } from 'rxjs/operators';
import { NotificationDetailsService } from '../notification-details/notification-details.service';
import { Subscription } from 'rxjs';
@Component({
  standalone: false,
  selector: 'ngx-notification',
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationComponent implements OnInit, OnDestroy {
  @ViewChild('notificationWindow') notificationWindow: TemplateRef<any>;

  private subscriptions$ = new Subscription();
  notificationRef: NbDialogRef<any>;
  notifications;
  loading: boolean = false;
  badgeCounter: number = 0;
  filters = {
    mentioned: true,
    mentioning: false,
    all: false,
    unread: true,
    read: false,
  };
  isAdmin: boolean;
  storageName: string;
  echo: Echo<any>;
  channel: Channel;
  user;
  filterBits;
  onNotificationView = new EventEmitter();
  readStatusFilter: string;
  mentionPermission: boolean = true;
  constructor(
    private dialogService: NbDialogService,
    private notificationService: NotificationService,
    public arDetailService: ArDetails,
    public commonService: CommonFunctions,
    private router: Router,
    private cd: ChangeDetectorRef,
    public notificationDetailsService: NotificationDetailsService,
  ) {}

  ngOnInit(): void {
    const currentUser = this.commonService.currentUser;
    this.storageName = `notificationSettings2-${currentUser.id}-${currentUser.company.external_id}`;
    this.isAdmin = currentUser.roles.includes('admin');

    const filters = StorageService.getItem(this.storageName, true);
    if (filters) {
      this.filters = JSON.parse(filters);
    } else {
      this.storeFilters();
    }
    this.notificationService
      .countNotifications()
      .pipe(take(1))
      // HTTP request auto-completes, manual unsubscribe unnecessary
      // eslint-disable-next-line rxjs/no-ignored-subscription
      .subscribe(response => {
        this.badgeCounter = response.count;
        this.cd.markForCheck();
      });
    this.echo = new Echo({
      broadcaster: 'pusher',
      key: window['env'].wsKey,
      wsHost: window['env'].wsHost,
      wsPort: window['env'].wsPort,
      authEndpoint: window['env'].wsAuth,
      channelAuthorization: {
        endpoint: window['env'].wsAuth,
        headers: {
          Authorization: `Bearer ${JSON.parse(StorageService.getItem('auth_app_token')).value}`,
        },
      },
      auth: {
        headers: {
          Authorization: `Bearer ${JSON.parse(StorageService.getItem('auth_app_token')).value}`,
        },
      },
      cluster: 'arpCluster',
      forceTLS: false,
    });
    this.user = JSON.parse(StorageService.getItem('ARP-user'));
    this.listenChannel();
  }

  listenChannel() {
    if (this.channel) {
      this.echo.leaveAllChannels();
      this.channel = null;
    }
    this.channel = this.echo
      .private(`users.notifications.count.${this.user.id}`)
      .listen('NotificationsCountUpdated', e => {
        if (e.id === this.user.id) {
          this.badgeCounter++;
          this.cd.markForCheck();
        }
      });
  }

  storeFilters() {
    StorageService.setItem(this.storageName, JSON.stringify(this.filters), true);
  }

  openNotificationWindow() {
    this.mentionPermission = this.getMentionPermissions(this.commonService.currentUser?.id);
    if (!this.mentionPermission) {
      this.filters.all = false;
    }
    document.documentElement.style.overflowY = 'hidden';
    if (this.badgeCounter > 0) {
      this.notificationService.updateNotifications();
      this.badgeCounter = 0;
      this.cd.markForCheck();
    }
    this.loading = true;
    this.notificationRef = this.dialogService.open(this.notificationWindow, {
      closeOnBackdropClick: true,
      closeOnEsc: true,
      hasScroll: false,
      hasBackdrop: true,
      dialogClass: 'notification-window',
    });
    this.subscriptions$.add(
      this.notificationRef.onClose.subscribe(() => {
        document.documentElement.style.overflowY = null;
      }),
    );
    this.fetchNotifications();
    this.readStatusFilter = this.determineReadStatusFilter();
  }

  getIconClass(category) {
    switch (category) {
      case 'Task Note':
        return 'task-note';
      case 'Balance Note':
        return 'balance-note';
      case 'Bucket Note':
        return 'bucket-note';
      case 'Task Mention':
        return 'task-mention';
    }
    return '';
  }

  getIconTooltip(category) {
    switch (category) {
      case 'Task Note':
        return 'This is a task note';
      case 'Balance Note':
        return 'This is a balance note';
      case 'Bucket Note':
        return 'This is a bucket note';
      case 'Resident Note':
        return 'This is a patient note';
      case 'Task Mention':
        return 'This is task mention';
    }
    return '';
  }

  getIconStyle(category) {
    switch (category) {
      case 'Resident Note':
        return 'font-size: 40px; color: #43c6d2';
    }
    return '';
  }

  fetchNotifications(): void {
    // HTTP request auto-completes, manual unsubscribe unnecessary
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.notificationService.getNotifications(this.filters).subscribe(response => {
      this.notifications = response.data.map(notification => ({
        ...notification,
        icon_class: this.getIconClass(notification.category),
        icon_tooltip: this.getIconTooltip(notification.category),
        icon_style: this.getIconStyle(notification.category),
        cleared_updated_at: this.arDetailService.clearDate(notification.updated_at),
        formatted_updated_at:
          this.arDetailService.getTimeForCurrentTimezone(notification.updated_at, '') +
          '. This is when the note was saved.',
      }));
      this.loading = false;
    });
  }

  viewMention(event, notification) {
    event.preventDefault();
    this.toggleNotification(notification, 1);
    let url = '';
    notification.read_at = new Date();

    switch (notification.category) {
      case 'Task Note':
      case 'Balance Note':
      case 'Bucket Note':
      case 'Task Mention':
        this.notificationDetailsService.onClickMention({
          id: notification.notable_id,
          note_id: notification.id,
          ...notification,
        });
        break;
      case 'Resident Note':
        url = this.router
          .createUrlTree([
            '/pages/residents',
            {
              id: notification.notable_id,
              note_id: notification.id,
            },
          ])
          .toString();
        window.open(url, '_blank');
        break;
    }
  }

  toggleNotification(notification, read) {
    notification.read_at = read ? new Date() : null;
    let category = 'note';
    switch (notification.category) {
      case 'Bucket Note':
        category = 'bucket-note';
        break;
      case 'Task Mention':
        category = 'task-mention';
        break;
    }
    // HTTP request auto-completes, manual unsubscribe unnecessary
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.notificationService.toggleNotification(notification.id, category, read).subscribe();
  }

  closeNotification() {
    this.notificationRef.close();
  }
  private determineReadStatusFilter(): string {
    if (this.filters.unread && this.filters.read) {
      return 'both';
    } else if (this.filters.unread) {
      return 'unread';
    } else if (this.filters.read) {
      return 'read';
    } else {
      this.filters.unread = true;
      return 'unread';
    }
  }
  updateFiltersAndFetchNotifications() {
    this.storeFilters();
    this.listenChannel();
    this.loading = true;
    this.fetchNotifications();
  }
  toggleFilter(filter) {
    if (filter === 'all' && !this.mentionPermission) return;
    this.filters[filter] = !this.filters[filter];
    if (filter === 'read' || filter === 'unread') {
      this.readStatusFilter = this.determineReadStatusFilter();
    }
    this.updateFiltersAndFetchNotifications();
  }
  updateReadStatusFilter(value: string) {
    this.filters.unread = value === 'unread' || value === 'both';
    this.filters.read = value === 'read' || value === 'both';
    this.readStatusFilter = value;
    this.updateFiltersAndFetchNotifications();
  }
  markAllRead() {
    this.notifications.forEach(function (notification) {
      notification.read_at = new Date();
    });
    // HTTP request auto-completes, manual unsubscribe unnecessary
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.notificationService.readNotifications(this.filters).subscribe();
  }

  trackNotification(index: number, notification: any): number {
    return notification.id;
  }

  tooltipText(notification) {
    return notification.category === 'Resident Note' ? 'Opens in a new window' : 'Opens in a same window';
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
    this.echo.leave(`users.notifications.count.${this.user.id}.${this.filterBits}`);
  }
  getMentionPermissions(user_id) {
    const originalPermissions = this.commonService.getUserPermissions();
    if (originalPermissions) {
      const allowedPermissions = ['access_all_mention'];
      const permissions = JSON.parse(JSON.stringify(originalPermissions));
      const allowed = this.commonService.getAllowedKey(
      allowedPermissions,
      permissions
    );
      if (allowed == 'access_all_mention') {
        return true;
      }
    }
    return false;
  }
}
