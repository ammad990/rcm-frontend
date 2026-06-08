import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { InboxService } from '../../../@core/mock/inbox.service';
import { InboxTotal } from '../../../@core/data/inbox';
import { LocalDataSource } from 'angular2-smart-table';
import { NbDialogService } from '@nebular/theme';
import { Subscription } from 'rxjs';
import { UserData } from '../../../@core/data/users';
import { ActivatedRoute } from '@angular/router';
import { CommonFunctions } from '../../../@core/data/common';
import { StatusesData } from '../../../@core/data/statuses';
import { NotificationService } from '../../../@core/mock/notification';
import { AuthService } from '../../../@core/services/auth.service';
import { StorageService } from '../../../@core/utils/storage.service';

@Component({
  standalone: false,
  selector: 'ngx-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
})
export class InboxListComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  inboxTotal: InboxTotal;
  source: LocalDataSource = new LocalDataSource();
  toTable: Array<any>;
  filters: Array<{ filter: string; value: string }> = [];
  settings;
  taskEdit: number;
  taskId: number | string | null = null;
  mention_task: number | string | null = null;
  highlightedNoteId: number;
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  taskEditId: number;
  highlightMention: boolean = false;
  statuses = [];
  @ViewChild('createEditTask') createEditTask: TemplateRef<any>;
  @ViewChild('editDialogTask') editDialogTask: TemplateRef<any>;
  private indexIdParam: number | string | null = null;
  balanceId: number;
  bucketId: number;
  bucketName: string;

  constructor(
    public inboxService: InboxService,
    private dialogService: NbDialogService,
    public userService: UserData,
    private activatedRoute: ActivatedRoute,
    private commonFunctions: CommonFunctions,
    private statusesService: StatusesData,
    private authService: AuthService,
    private notificationService: NotificationService,
  ) {}

  ngOnInit(): void {
    this.checkCompanyInQueryParams();
    this.subscriptions$.add(
      this.statusesService.statusList.subscribe(data => {
        if (data) {
          this.statuses = data;
        }
      }),
    );
    this.subscriptions$.add(
      this.statusesService.statusChanged.subscribe(data => {})
    );
    this.subscriptions$.add(
      this.activatedRoute.params.subscribe(params => {
        this.routeParamChecks(params);
      }),
    );
    this.subscriptions$.add(
      this.activatedRoute.queryParams.subscribe(params => {
        this.routeParamChecks(params);
      }),
    );
  }

  private routeParamChecks(params) {
    if (params && params.id) {
      this.taskEdit = params.id;
    }
    if (params && params.note_id) {
      this.highlightedNoteId = params.note_id;
      // Intentionally not capturing subscription:
      // mutating HTTP request must run to completion; do not cancel on component destroy
      // eslint-disable-next-line rxjs/no-ignored-subscription
      this.notificationService.toggleNotification(this.highlightedNoteId, 'note', 1).subscribe();
    }
    if (params && params.task_id) {
      this.taskEdit = params.task_id;
    }
    if (params && params.mention_task) {
      this.highlightMention = true;
      // Intentionally not capturing subscription:
      // mutating HTTP request must run to completion; do not cancel on component destroy
      // eslint-disable-next-line rxjs/no-ignored-subscription
      this.notificationService.toggleNotification(params.mention_task, 'task-mention', 1).subscribe();
    }
    if (params && params.balance_id) {
      this.balanceId = params.balance_id;
    }
    if (params && params.bucket_id) {
      this.bucketId = params.bucket_id;
      this.bucketName = params.bucket_name;
    }
  }

  onTaskAmountUpdate(data) {
    const statusColorMap = new Map<number, string>([
      [0, '#3366ff'], // To do
      [1, '#db2c66'], // Stuck
      [4, '#0095ff'], // Not needed
      [2, '#ffc94d'], // Working
      [3, '#00b887'], // Done
    ]);
    data['statuses'] = data['statuses'].map(item => {
      const formatedCount = new Intl.NumberFormat('en-US').format(item.count);
      return { ...item, color: statusColorMap.get(item.code) ?? '#000', count: formatedCount };
    });
    data['formattedTotal'] = new Intl.NumberFormat('en-US').format(data['total']);
    this.inboxTotal = data;
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  createTask() {
    this.dialogService.open(this.createEditTask, this.config);
  }

  onFormClose(ref) {
    ref.close();
  }

  private checkCompanyInQueryParams() {
    this.subscriptions$.add(
      this.activatedRoute.params.subscribe(data => {
        if (data.task_id && data.mention_task) {
          this.taskId = data.task_id;
          this.mention_task = data.mention_task;
        } else if (data.balance_id) {
          this.balanceId = data.balance_id;
        } else if (data.bucket_id) {
          this.bucketId = data.bucket_id;
          this.bucketName = data.bucket_name;
        } else {
          this.taskId = null;
          this.mention_task = null;
        }
        this.indexIdParam = data.id;
        this.changeCompany(data);
      }),
    );
  }

  getStatusTooltip(status) {
    return `This is the number of Tasks in '${status}' status. These numbers update when you update the column filters below.
    For example, if you filter for a teammate's Tasks this will update.`;
  }

  changeCompany(data) {
    if (
      this.commonFunctions.currentUser.company.external_id != data.company_code &&
      (this.indexIdParam || this.taskId || this.balanceId || this.bucketId)
    ) {
      const desireCompany = this.commonFunctions.currentUser.parent_users_companies.find(
        el => el.external_id == data.company_code,
      );

      if (desireCompany) {
        this.commonFunctions.setLastPage('/pages/inbox');
        const previousUser = StorageService.getItem('ARP-user');
        this.authService.loginCompany(desireCompany.name).then(res => {
          const currentToken = JSON.parse(StorageService.getItem('auth_app_token'));
          currentToken.value = res.token;
          StorageService.removeItem('inboxSortId');
          StorageService.removeItem('inboxColumnSetting5');
          StorageService.removeItem('rWColumnSettings2');
          StorageService.setItem('ARP-user', previousUser);

          let redirectUrl = `/pages/inbox;id=${this.indexIdParam}`;

          if (this.taskId && this.mention_task) {
            redirectUrl = `/pages/inbox;task_id=${this.taskId};mention_task=${this.mention_task}`;
          }

          if (this.balanceId) {
            redirectUrl = `/pages/inbox;balance_id=${this.balanceId};company_code=${data.company_code}`;
          }

          if (this.bucketId) {
            redirectUrl = `/pages/inbox;bucket_id=${this.bucketId};bucket_name=${data.bucket_name};company_code=${data.company_code}`;
          }

          window.location.replace(
            `/change-company?company-token=${btoa(JSON.stringify(currentToken))}&user-token=${btoa(
              JSON.stringify(res),
            )}&redirect_url=${redirectUrl}`,
          );
        });
      }
    }
  }
}
