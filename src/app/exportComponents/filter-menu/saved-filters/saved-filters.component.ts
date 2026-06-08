import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';

import { FilterObject } from '../models';
import { FilterService } from '../filter.service';
import { NbDialogService, NbToastrService, NbPopoverDirective } from '@nebular/theme';
import { StorageService } from '../../../@core/utils/storage.service';

@Component({
  standalone: false,
  selector: 'ngx-saved-filters',
  templateUrl: './saved-filters.component.html',
  styleUrls: ['./saved-filters.component.scss'],
})
export class SavedFiltersComponent implements OnInit {
  @Input() filterType: string;
  @Input() filters: FilterObject[];
  @Output() onDeleteFilter: EventEmitter<FilterObject> = new EventEmitter<FilterObject>();
  @Output() onOpenSaveFilterView: EventEmitter<any> = new EventEmitter();
  @Output() onSelectFilter: EventEmitter<FilterObject> = new EventEmitter<FilterObject>();
  @Output() saveFilterView: EventEmitter<FilterObject> = new EventEmitter<FilterObject>();
  @ViewChild(NbPopoverDirective) popover;
  private selectedFilter: FilterObject = null;

  constructor(
    private filterService: FilterService,
    private dialogService: NbDialogService,
    private toastrService: NbToastrService,
  ) {}

  ngOnInit(): void {}

  public getPrivateFilter() {
    return this.filters.filter(el => el.availability === 'private');
  }

  public getPublicFilter() {
    return this.filters.filter(el => el.availability === 'public');
  }

  public openSaveFilterView() {
    this.popover.hide();
    this.onOpenSaveFilterView.emit();
  }

  copyLink(filter: FilterObject) {
    const viewMapping: { [key: string]: string } = {
      'ar-aging': 'AR Aging',
      'task-inbox': 'Task Inbox',
      dashboard: 'report',
    };
    const successMessage = `The recipient will be able to see the same ${
      viewMapping[this.filterType] || 'report'
    } view as you can`;
    navigator.clipboard.writeText(this.filterService.getUrlToCopy(filter.uuid, this.filterType)).then(() => {
      this.toastrService.success(
        `Paste the link to this view in an email or chat message. ${successMessage} ` +
          '(if they have the same access permissions). ',
        'Link copied to your clipboard!',
      );
    });
  }

  public selectFilter(filter: FilterObject) {
    this.setLastSort(filter);
    this.onSelectFilter.emit(filter);
  }

  private setLastSort(filter: FilterObject) {
    const data = JSON.parse(filter.data);
    const sortOrders = data?.sortOrders || [];

    let lastOrder = null;
    if (sortOrders.length > 0) {
      if (sortOrders[0] === 'order_by') {
        const filters = JSON.parse(data.filters);
        const orderBy = filters?.find(el => el.filter === 'order_by')?.value;
        if (orderBy) {
          lastOrder = JSON.parse(orderBy)[0];
        }
      } else {
        lastOrder = sortOrders[0].replace('order_by_', '');
        if (lastOrder === 'payer_name') {
          lastOrder = 'payer_desc';
        }
      }
    }

    StorageService.setItem('lastItemSorted', lastOrder);
  }

  public btnOpenDeleteDialog(filter: FilterObject, dialog: TemplateRef<any>) {
    this.selectedFilter = filter;
    this.dialogService.open(dialog, { context: filter.title });
  }

  public btnDeleteFilter(ref: any) {
    this.filterService
      .deleteFilter(this.selectedFilter.id)
      .toPromise()
      .then(res => {
        this.onDeleteFilter.emit(this.selectedFilter);
      })
      .catch(err => {
        this.toastrService.danger(err.error.message, 'We cannot remove it');
      })
      .finally(() => {
        ref.close();
      });
  }

  public truncateStringWithWordCompletion(input: string, maxLength: number = 26): string {
    if (input.length > maxLength) {
      return input.slice(0, maxLength) + '...';
    }
    return input;
  }

  public populatePublicFilterTooltip(filter: FilterObject) {
    if (filter.title.length < 26) {
      return `Created by ${filter.created_by.name} (${filter.created_by.email}, ${filter.created_at}).`;
    } else {
      return `${filter.title}.
      Created by ${filter.created_by.name} (${filter.created_by.email}, ${filter.created_at}).`;
    }
  }

  public populatePrivateFilterTooltip(filter: FilterObject) {
    if (filter.title.length < 26) {
      return `Created by you on ${filter.created_at}`;
    } else {
      return `${filter.title} \n
      Created by you on ${filter.created_at}`;
    }
  }

  saveFilter(event: MouseEvent) {
    event.preventDefault();
    this.saveFilterView.emit();
  }
}
