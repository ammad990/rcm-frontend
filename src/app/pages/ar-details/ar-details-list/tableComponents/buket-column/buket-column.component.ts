import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  OnDestroy,
  Output,
  ChangeDetectorRef,
  DestroyRef,
  inject,
} from '@angular/core';
import { ViewChild, TemplateRef } from '@angular/core';

import { ArDetails, BalanceListItem } from '../../../../../@core/data/ar-details';
import { CommonFunctionsService } from '../../../../../@core/mock/common-functions.service';
import { ColorObject } from '../../../../../exportComponents/color-label/model';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { ColorLabelService } from '../../../../../@core/mock/color-label.service';
import { ImportData } from '../../../../../@core/data/import';
import * as moment from 'moment/moment';
import { Cell } from 'angular2-smart-table';
import { NotesData } from '../../../../../@core/data/notes';
import { WorkflowObject } from '../../../../../exportComponents/bulk-update/bulk-update-workflow/workflow-model';
import { WorkflowData } from '../../../../../@core/data/workflow';
import { ArDetailsListService } from '../../ar-details-list.service';
import { DuplicateWorkflowComponent } from '../../../../../exportComponents/duplicate-workflow/duplicate-workflow.component';
import { Subscription } from 'rxjs';
@Component({
  standalone: false,
  selector: 'ngx-buket-column',
  templateUrl: './buket-column.component.html',
  styleUrls: ['./buket-column.component.scss'],
})
export class BuketColumnComponent implements OnInit, AfterViewInit, OnDestroy {
  value;
  rowData: BalanceListItem;
  @Output() cellClick: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('editDialogTask') editDialogTask: TemplateRef<any>;
  taskWidth;
  taskOpen;
  label_date;
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  public bucketColor: string | null;
  public bucketDate: string;

  public tooltip: string | null;
  public toolTipTrigger: string = 'noop';
  public multiColorMode: ColorObject;
  public selectedColor: string;
  public bucketCursor: boolean = false;
  private colorLabelList: ColorObject[] = [];
  public bucketModelOpening: boolean = false;
  public bulkNotes: string;
  public bulkNotesReadStatus: boolean;
  public bulkWorkflows: WorkflowObject;
  public badgeStatus: string;
  public markAsRead: boolean = false;
  rowSpinner: boolean = false;
  private subscriptions$ = new Subscription();
  static componentInit(instance: BuketColumnComponent, cell: Cell) {
    instance.value = cell.getRawValue();
    instance.rowData = cell.getRow().getData();
  }
  @Output() closePatientPopup: EventEmitter<number> = new EventEmitter();

  constructor(
    public commonFunctionsService: CommonFunctionsService,
    public arDetails: ArDetails,
    private dialogService: NbDialogService,
    private colorLabelService: ColorLabelService,
    private cdRef: ChangeDetectorRef,
    private importService: ImportData,
    public noteService: NotesData,
    private workflowService: WorkflowData,
    public arDetailsListService: ArDetailsListService,
    private toastrService: NbToastrService,
  ) { }

  ngOnInit(): void {
    if (this.value.color_label) {
      this.tooltip = this.value.color_label.label;
      if (this.tooltip) this.toolTipTrigger = 'hint';
      if (this.tooltip && this.value?.color_label?.label_date) {
        this.label_date = this.arDetails.getTimeForCurrentTimezone(this.value?.color_label?.label_date, '');
        this.label_date = this.arDetails.getDateFromTimeZone(this.label_date, '');
        this.tooltip = this.tooltip + ' (' + this.label_date + ')';
      }
    }
    if (this.value) {
      this.getBadgeStatus(this.value);
    }
    this.markAsRead = this.value?.badge?.new === 0;
    this.subscriptions$.add(
      this.arDetails.multiColorMode.subscribe(res => {
        this.multiColorMode = res;
        this.cdRef.detectChanges();
      }),
    );
    this.colorLabelList = this.colorLabelService.getLocalColorLabelList();
    this.subscriptions$.add(
      this.arDetails.bucketModalOpening.subscribe(data => {
        this.bucketModelOpening = data;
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
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  ngAfterViewInit() { }

  onClick() {
    if (this.rowData.strikeOutRow) {
      return;
    }
    if (this.multiColorMode) {
      const oldColor = this.value.color;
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
      if (this.bulkWorkflows.association === 'Bucket') {
        this.triggerBulkWorfklows();
      }
    }
    if (!this.bulkNotes && !this.multiColorMode && !this.bulkWorkflows) {
      if (this.bucketModelOpening) {
        return;
      }
      this.bucketCursor = false;
      this.cellClick.emit({
        ...this.value,
        id: this.rowData.id,
        payer: this.rowData.payer,
        resident: this.rowData.resident,
      });
    }
  }

  saveBucketColor() {
    this.rowSpinner = true;
    const hexColor = this.multiColorMode.hex_color;
    this.setBucketDate();
    this.arDetails
      .editSingleBucketColor(this.rowData.id, this.value.bucketName, hexColor, this.bucketDate)
      .then(result => {
        if (this.multiColorMode) {
          this.tooltip = this.multiColorMode.label;
          this.label_date = this.arDetails.getTimeForCurrentTimezone(result.colorLabelLog.label_date, '');
          this.label_date = this.arDetails.getDateFromTimeZone(this.label_date, '');
          this.tooltip = this.tooltip + ' (' + this.label_date + ')';
          this.toolTipTrigger = 'hover';
          this.value.color = hexColor;
          this.value.color_label = this.multiColorMode;
          this.rowSpinner = false;
          this.cdRef.detectChanges();
        }
      });
  }

  convertDate(dateAgo?: number) {
    const colorShiftedAt = this.importService.arImportedAtValue['color_shifted_at'];
    const exportedAt = this.importService.arImportedAtValue['exported_at'];
    if (dateAgo) {
      return moment(colorShiftedAt ? colorShiftedAt : exportedAt, 'MM/DD/YY h:mma')
        .subtract(dateAgo, 'month')
        .toString();
    } else {
      return moment(colorShiftedAt ? colorShiftedAt : exportedAt, 'MM/DD/YY h:mma').toString();
    }
  }

  hexIsDark(color): boolean {
    if (color != null) {
      const hex = color.replace('#', '');
      const cR = parseInt(hex.substring(0, 0 + 2), 16);
      const cG = parseInt(hex.substring(2, 2 + 2), 16);
      const cB = parseInt(hex.substring(4, 4 + 2), 16);
      const brightness = (cR * 299 + cG * 587 + cB * 114) / 1000;
      return brightness < 155;
    }
    return false;
  }

  private saveBulkNotes() {
    this.setBucketDate();
    this.rowSpinner = true;
    this.noteService.addBucketNotes(this.rowData.id, this.value.bucketName, this.bulkNotes, this.bucketDate).then(
      res => {
        this.arDetailsListService.arDetailsService.balanceBucketWatched(this.rowData.id, this.value.bucketName).then(
          data => {
            const event = new MouseEvent('click');
            if (this.bulkNotesReadStatus) {
              this.onBadgeClick(event, this.markAsRead);
            }
            this.value.bucketNote = data.bucketNote;
            this.rowSpinner = false;
            this.cdRef.detectChanges();
          },
          error => {
            this.cdRef.detectChanges();
            this.rowSpinner = false;
          },
        );
      },
      error => {
        this.cdRef.detectChanges();
        this.rowSpinner = false;
      },
    );
  }

  setBucketDate() {
    if (this.value.bucketName === 'current') {
      this.bucketDate = this.convertDate();
    }
    if (this.value.bucketName.includes('bucket_')) {
      const dateAgo = parseInt(this.value.bucketName.split('_')[1], 10);
      this.bucketDate = this.convertDate(dateAgo / 30);
    }
  }
  private triggerBulkWorfklows(shouldCheckDuplicate = true) {
    if (shouldCheckDuplicate) {
      this.handleDuplicateCheck();
      return;
    }
    this.rowSpinner = true;
    this.workflowService
      .updateBalanceWorkflow(this.rowData.id, this.bulkWorkflows.name, this.bulkWorkflows.detail, this.value.bucketName)
      .then(
        res => {
          this.workflowService.getWorkflowBalances(this.rowData.id, this.value.bucketName, 0).then(
            data => {
              this.value.workflow = data;
              this.rowSpinner = false;
              this.cdRef.detectChanges();
            },
            error => {
              this.rowSpinner = false;
              this.cdRef.detectChanges();
              this.toastrService.show('', error.title, { status: 'danger', duration: 5000 });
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

  getBadgeStatus(value) {
    const hasNewBadge = value.badge?.new && value.badge.new > 0;
    if (hasNewBadge) {
      this.badgeStatus = 'danger';
      return;
    }
    this.badgeStatus = 'basic';
  }

  onBadgeClick($event, action) {
    $event.stopPropagation();
    action = action ? 'mark_as_read' : 'mark_as_unread';
    this.noteService
      .updateNotesStatus(this.rowData.id, this.value.bucketName, null, action)
      .then(res => {
        if (this.value?.badge) {
          this.value.badge.new = !this.markAsRead ? this.value.badge.total : 0;
        }
      })
      .catch(error => {});

    this.markAsRead = !this.markAsRead;
    this.badgeStatus = !this.markAsRead ? 'danger' : 'basic';
  }

  private handleDuplicateCheck() {
    const payload = {
      workflow: this.bulkWorkflows.name,
      balance_id: this.rowData.id,
      bucket_name: this.value.bucketName,
      association: this.bulkWorkflows.association === 'balance' ? 'balance' : 'bucket',
      detail: this.bulkWorkflows.detail,
    };

    this.workflowService.checkWorkflowExists(payload).then(duplicate => {
      if (duplicate?.exists) {
        const dialogRef = this.dialogService.open(DuplicateWorkflowComponent, {
          context: {
            workflowTemplateName: this.bulkWorkflows.name,
            workflowType: payload?.association,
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
