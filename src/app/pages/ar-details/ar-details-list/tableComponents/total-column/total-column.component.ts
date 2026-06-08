import { ChangeDetectorRef, Component, EventEmitter, OnInit, Output, inject, OnDestroy } from '@angular/core';

import { ArDetails, BalanceListItem } from '../../../../../@core/data/ar-details';
import { CommonFunctionsService } from '../../../../../@core/mock/common-functions.service';
import { ColorObject } from '../../../../../exportComponents/color-label/model';
import { ColorLabelService } from '../../../../../@core/mock/color-label.service';
import { Cell } from 'angular2-smart-table';
import { NotesData } from '../../../../../@core/data/notes';
import { WorkflowObject } from '../../../../../exportComponents/bulk-update/bulk-update-workflow/workflow-model';
import { WorkflowData } from '../../../../../@core/data/workflow';
import { ArDetailsListService } from '../../ar-details-list.service';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { DuplicateWorkflowComponent } from '../../../../../exportComponents/duplicate-workflow/duplicate-workflow.component';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-total-column',
  templateUrl: './total-column.component.html',
  styleUrls: ['./total-column.component.scss'],
})
export class TotalColumnComponent implements OnInit, OnDestroy {
  renderValue;
  badge;
  isCreditAmount;
  background: string;
  tooltip;
  label_date;
  public multiColorMode: ColorObject;
  public bulkNotes: string;
  public bulkNotesReadStatus: boolean;
  public bucketCursor: boolean = false;
  private colorLabelList: ColorObject[] = [];
  public bulkWorkflows: WorkflowObject;
  public badgeStatus: string;
  public markAsRead: boolean = false;
  value: string;
  rowData: BalanceListItem;
  @Output() balanceDetail: EventEmitter<number> = new EventEmitter();
  @Output() closePatientPopup: EventEmitter<number> = new EventEmitter();

  rowSpinner: boolean = false;
  private subscriptions$ = new Subscription();
  static componentInit(instance: TotalColumnComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  strikeOutTooltip;

  constructor(
    private commonF: CommonFunctionsService,
    private colorLabelService: ColorLabelService,
    public arDetails: ArDetails,
    private cdRef: ChangeDetectorRef,
    public noteService: NotesData,
    private workflowService: WorkflowData,
    public arDetailsListService: ArDetailsListService,
    private toastrService: NbToastrService,
    private dialogService: NbDialogService,
  ) { }
  ngOnInit(): void {
    if (this.rowData) {
      this.badgeStatus = this.rowData.badge.new === 0 ? 'basic' : 'danger';
      this.markAsRead = this.rowData.badge.new === 0;

      if (this.value && parseFloat(this.value) < 0 && parseFloat(this.rowData['total_percent']) < 10) {
        this.isCreditAmount = true;
      } else {
        this.isCreditAmount = false;
      }
      this.badge = this.rowData.badge;
      this.renderValue = this.commonF.currencyConvert(this.value);
      this.background = this.commonF.getBgTransparencyStyle(this.rowData['total_percent']);
      if (this.rowData?.balance_color_label) {
        this.tooltip = this.rowData?.balance_color_label?.label;
        this.label_date = this.arDetails.getTimeForCurrentTimezone(this.rowData?.balance_color_label['label_date'], '');
        this.label_date = this.arDetails.getDateFromTimeZone(this.label_date, '');
        this.tooltip = this.tooltip + ' (' + this.label_date + ')';
      }
      if (this.rowData?.strikeOutRow) {
        this.strikeOutTooltip =
          `This Payer's amount is currently being filtered out. So you only see the subtotal of the selected Payers. \n` +
          `Update or clear my filter`;
      }
    }

    this.subscriptions$.add(
      this.arDetails.multiColorMode.subscribe(res => {
        this.multiColorMode = res;
        this.cdRef.detectChanges();
      }),
    );
    this.subscriptions$.add(
      this.arDetails.bulkNotes.subscribe(res => {
        this.bulkNotes = res?.text;
        this.bulkNotesReadStatus = res?.readStatus;
        this.cdRef.detectChanges();
      }),
    );
    this.subscriptions$.add(
      this.arDetails.bulkWorkflows.subscribe(res => {
        this.bulkWorkflows = res;
        this.cdRef.detectChanges();
      }),
    );
    this.colorLabelList = this.colorLabelService.getLocalColorLabelList();
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  onBadgeClick($event, action) {
    $event.stopPropagation();
    action = action ? 'mark_as_read' : 'mark_as_unread';
    this.noteService
      .updateNotesStatus(this.rowData.id, null, null, action)
      .then(res => {
        if (this.rowData?.badge) {
          this.rowData.badge.new = !this.markAsRead ? this.rowData.badge.total : 0;
        }
      })
      .catch(error => {});

    this.markAsRead = !this.markAsRead;
    this.badgeStatus = !this.markAsRead ? 'danger' : 'basic';
  }

  onCellClick($event) {
    if (this.rowData.strikeOutRow) {
      return;
    }
    if (this.multiColorMode) {
      const oldColor = this.rowData.balance_color;
      const newColor = this.multiColorMode.hex_color;

      this.saveBucketColor();
      if (this.colorLabelList) {
        // add total uses
        const colorLabel = this.colorLabelList.find(el => el.hex_color === newColor);
        if (colorLabel) colorLabel.total_uses += 1;
        // subtract total uses
        const rColorLabel = this.colorLabelList.find(el => el.hex_color === oldColor);
        if (rColorLabel) rColorLabel.total_uses -= 1;
      }
    }
    if (this.bulkNotes) {
      this.saveBulkNotes();
    }
    if (this.bulkWorkflows) {
      if (this.bulkWorkflows.association === 'Balance') {
        this.triggerBulkWorfklows();
      }
    }
    if (!this.bulkNotes && !this.multiColorMode && !this.bulkWorkflows) {
      this.balanceDetail.emit(this.rowData.id);
    }
  }

  openBalance() {
    this.balanceDetail.emit(this.rowData.id);
  }

  hexIsDark(balance_color: string) {
    if (balance_color != null) {
      const hex = balance_color.replace('#', '');
      const cR = parseInt(hex.substring(0, 0 + 2), 16);
      const cG = parseInt(hex.substring(2, 2 + 2), 16);
      const cB = parseInt(hex.substring(4, 4 + 2), 16);
      const brightness = (cR * 299 + cG * 587 + cB * 114) / 1000;
      return brightness < 155;
    }
    return false;
  }

  private saveBucketColor() {
    this.rowSpinner = true;
    this.arDetails
      .balanceColorUpdate(
        this.rowData.id,
        this.multiColorMode.hex_color === '#ffffff' ? null : this.multiColorMode.hex_color,
      )
      .then(result => {
        if (this.multiColorMode) {
          this.tooltip = this.multiColorMode.label;
          this.label_date = this.arDetails.getTimeForCurrentTimezone(result.label_date, '');
          this.label_date = this.arDetails.getDateFromTimeZone(this.label_date, '');
          this.tooltip = this.tooltip + ' (' + this.label_date + ')';
          this.rowData.balance_color_label = this.multiColorMode;
          this.rowData.balance_color = this.multiColorMode.hex_color;
          this.rowSpinner = false;
          this.cdRef.detectChanges();
        }
      });
  }

  private saveBulkNotes() {
    this.rowSpinner = true;
    this.noteService.addBalanceNote(this.rowData.id, this.bulkNotes).then(
      res => {
        this.arDetailsListService.arDetailsService.balanceWatched(this.rowData.id).then(
          data => {
            const event = new MouseEvent('click');
            if (this.bulkNotesReadStatus) {
              this.onBadgeClick(event, !this.markAsRead);
            }
            this.rowData.notes = data.notes;
            this.rowData.badge = data.badge;
            this.rowSpinner = false;
            this.cdRef.detectChanges();
          },
          error => {
            this.rowSpinner = false;
            this.cdRef.detectChanges();
          },
        );
      },
      error => {
        this.rowSpinner = false;
        this.cdRef.detectChanges();
      },
    );
  }

  private triggerBulkWorfklows(shouldCheckDuplicate = true) {
    if (shouldCheckDuplicate) {
      this.handleDuplicateCheck();
      return;
    }
    // workflowservice to trigger workflow
    this.rowSpinner = true;
    this.workflowService
      .updateBalanceWorkflow(this.rowData.id, this.bulkWorkflows.name, this.bulkWorkflows.detail, 'balance')
      .then(
        res => {
          this.workflowService.getWorkflowBalances(this.rowData.id, 'balance', 0).then(
            data => {
              this.rowData.workflow = data;
              this.rowSpinner = false;
              this.cdRef.detectChanges();
            },
            error => {
              this.rowSpinner = false;
              this.cdRef.detectChanges();
              this.toastrService.show('', error.title, { duration: 5000, status: 'danger' });
            },
          );
        },
        error => {
          this.rowSpinner = false;
          this.cdRef.detectChanges();
        },
      );
  }

  setCellClass(): object {
    return {
      'cursor-bucket': this.multiColorMode || this.bulkNotes || this.bulkWorkflows,
      pointer: !this.multiColorMode && !this.bulkNotes && !this.bulkWorkflows,
    };
  }
  private handleDuplicateCheck() {
    const payload = {
      workflow: this.bulkWorkflows.name,
      balance_id: this.rowData.id,
      association: this.bulkWorkflows.association === 'Balance' ? 'balance' : 'bucket',
      detail: this.bulkWorkflows.detail,
    };

    this.workflowService.checkWorkflowExists(payload).then(duplicate => {
      if (duplicate?.exists) {
        const dialogRef = this.dialogService.open(DuplicateWorkflowComponent, {
          context: {
            workflowTemplateName: this.bulkWorkflows.name,
            workflowType: this.bulkWorkflows.association,
            payload: payload,
            workflow: duplicate,
          },
        });

        const dialogRefSub$ = dialogRef.onClose.subscribe(confirm => {
          if (confirm === 'triggerWorkflow') {
            this.triggerBulkWorfklows(false);
          }
          dialogRefSub$.unsubscribe();
        });
        this.subscriptions$.add(dialogRefSub$);
      } else {
        this.triggerBulkWorfklows(false);
      }
    });
  }
}
