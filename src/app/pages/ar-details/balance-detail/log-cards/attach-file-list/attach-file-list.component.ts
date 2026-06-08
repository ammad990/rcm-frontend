import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, TemplateRef } from '@angular/core';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { CommonFunctions } from '../../../../../@core/data/common';
import { AttachFileService } from '../../../../../@core/mock/attach-file.service';
import { NbDialogService, NbDialogRef, NbToastrService } from '@nebular/theme';

@Component({
  standalone: false,
  selector: 'ngx-attach-file-list',
  templateUrl: './attach-file-list.component.html',
  styleUrls: ['./attach-file-list.component.scss'],
})
export class AttachFileListComponent implements OnInit {
  private _log: any;
  public regex = /\['(.*?)',\s*'(.*?)'\]/g; // This regular expression detect color label change log in string
  get log() {
    return this._log;
  }
  @Input() page: string = '';
  @Input()
  set log(newVal: any) {
    if (this._log === newVal) {
      return;
    }
    this._log = newVal;
    this.cd.markForCheck();
    this.logChange.emit(this._log);
  }
  @Output() logChange = new EventEmitter();
  @Input() currentUserId: number;
  @Input() highlightNoteId;
  @Input() uploadType: string;
  @Output() onFail: EventEmitter<void> = new EventEmitter();
  @Output() onFinish: EventEmitter<void> = new EventEmitter();
  @Output() onReplace: EventEmitter<any> = new EventEmitter();
  @Output() onCancel: EventEmitter<void> = new EventEmitter();
  @Output() onDelete: EventEmitter<void> = new EventEmitter();
  showEditedText: boolean;
  showNoteEdit;
  showCreatedBy: boolean;
  dateCreate: { ago: string; time: string };
  dateUpdate: { ago: string; time: string };
  constructor(
    private adDetailService: ArDetails,
    private cd: ChangeDetectorRef,
    public commonFunctions: CommonFunctions,
    private attachFileService: AttachFileService,
    private dialogService: NbDialogService,
    private toastrService: NbToastrService,
  ) {}

  ngOnInit(): void {
    this.dateCreate = {
      ago: this.adDetailService.clearDate(this.log.created_at),
      time: this.adDetailService.getTimeForCurrentTimezone(this.log.created_at, ''),
    };
    if (this.log.updated_at) {
      this.dateUpdate = {
        ago: this.adDetailService.clearDate(this.log.updated_at),
        time: this.adDetailService.getTimeForCurrentTimezone(this.log.updated_at, ''),
      };
    }
    if (this.log.id === undefined) {
      this.attachFileService.attachFile(
        this.uploadType,
        this.log.notable_id,
        this.log.file,
        this.log.notable_bucket,
        this.log.notable_bucket_date,
        this.log.replaceId,
      );
      this.attachFileService.onFail?.subscribe(_ => {
        this.onFail.emit();
      });
      this.attachFileService.onFinish?.subscribe(_ => {
        this.onFinish.emit();
      });
      this.attachFileService.onCancel?.subscribe(_ => {
        this.onCancel.emit();
      });
    } else {
      this.log.url = this.attachFileService.getURL(this.log.url);
    }
  }

  replaceFile($event): void {
    this.onReplace.emit({
      replaceId: this.log.id,
      balanceId: this.log.notable_id,
      bucketName: this.log.notable_bucket,
      type: this.log.type,
      file: $event,
    });
  }

  downloadFile($event) {
    $event.preventDefault();
    this.attachFileService.downloadFile(this.log.url, null, true);
  }

  copyLink($event) {
    $event.preventDefault();
    this.attachFileService.copyLink(this.log.share_url);
    this.toastrService.show('', 'Link copied to your clipboard!', {
      duration: 2000,
      status: 'success',
    });
  }

  confirmDelete(dialog: TemplateRef<any>) {
    this.dialogService.open(dialog, { context: 'Are you sure you want to delete this file?' });
  }

  deleteFile(dialog: NbDialogRef<any>) {
    this.attachFileService.deleteFile(this.uploadType, this.log.id);
    this.attachFileService.onDelete?.subscribe(_ => {
      this.onDelete.emit();
      dialog.close();
    });
  }
}
