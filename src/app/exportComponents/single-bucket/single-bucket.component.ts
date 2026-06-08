import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ArDetails, SingleBucket } from '../../@core/data/ar-details';
import { CreateTask, InboxData } from '../../@core/data/inbox';
import { DatePipe } from '@angular/common';
import { NbToastrService } from '@nebular/theme';
import { CommonFunctions } from '../../@core/data/common';
import * as moment from 'moment';
import { ColorObject } from '../color-label/model';
import { NotesData } from '../../@core/data/notes';
import { StorageService } from '../../@core/utils/storage.service';
import { ImportData } from '../../@core/data/import';
import { FacilityDetails } from '../../@core/data/facilitie';
import { NoteListComponent } from '../note-list/note-list.component';
import { Clipboard } from '@angular/cdk/clipboard';
import { Router } from '@angular/router';
import { AttachFileService } from '../../@core/mock/attach-file.service';
import { ColorLabelService } from '../../@core/mock/color-label.service';

@Component({
  standalone: false,
  selector: 'ngx-single-bucket',
  templateUrl: './single-bucket.component.html',
  styleUrls: ['./single-bucket.component.scss'],
})
export class SingleBucketComponent implements OnInit, OnDestroy {
  @Input() currentBucket;
  @Input() statusList;
  @Input() focusNoteId;
  @Input() colorList: Array<ColorObject> = [];
  @Input() balanceData;
  @Output() onNoteSave: EventEmitter<any> = new EventEmitter();
  @Output() onNoteEdit: EventEmitter<any> = new EventEmitter();
  @Output() onNoteDelete: EventEmitter<any> = new EventEmitter();
  @Output() onColorChange: EventEmitter<any> = new EventEmitter();
  @Output() onBucketChangeColor: EventEmitter<any> = new EventEmitter();
  @Output() onColorLabelClose: EventEmitter<any> = new EventEmitter<any>();
  @Output() onBucketAttach: EventEmitter<any> = new EventEmitter<any>();
  @Output() bucketWorkflowEvent: EventEmitter<any> = new EventEmitter();
  @Output() onTaskRedirect: EventEmitter<number> = new EventEmitter();
  @Output() onCreateTaskForBucket: EventEmitter<number> = new EventEmitter();
  @Output() noteChanged = new EventEmitter<boolean>();
  disabledText: string = 'You currently don’t have permission to edit the colors and labels. \n Ask an Admin to do this for you, or to give you permission';
  edit_color_permissions: boolean = true;
  showTextEditor: boolean = true;
  currentUser;
  bucketColor;
  focusedNoteId;
  showSaveBucketColorBtn: boolean = false;
  @Input() importData: any;
  logList: Array<any> = [];
  facilityDetails: FacilityDetails;

  taskData;
  @ViewChild(NoteListComponent) noteList: NoteListComponent;
  _logListLoader: boolean = true;
  attachFileFail: boolean = false;
  attachFileFinish: boolean = false;
  attachFileDelete: boolean = false;

  set logListLoader(value: boolean) {
    this._logListLoader = value;

    if (!value) {
      if (this.attachFileFail) {
        this.toastrService.show(
          '',
          'Oops! The file is too big. The maximum file size is 20 MB. Please upload a smaller file.',
          { duration: 2000, status: 'danger' },
        );
        this.attachFileFail = false;
      } else if (this.attachFileFinish) {
        this.toastrService.show('', 'Your file has been attached!', { duration: 2000, status: 'success' });
        this.attachFileFinish = false;
      } else if (this.attachFileDelete) {
        this.toastrService.show('', 'The file has been deleted', { duration: 2000, status: 'success' });
        this.attachFileDelete = false;
      }
    }
  }

  get logListLoader(): boolean {
    return this._logListLoader;
  }
  copyLinkUrl: string = '';
  constructor(
    private arDetailsService: ArDetails,
    private inboxService: InboxData,
    private datePipe: DatePipe,
    private toastrService: NbToastrService,
    public commonFunctions: CommonFunctions,
    public noteService: NotesData,
    public importService: ImportData,
    private clipboard: Clipboard,
    private router: Router,
    private attachFileService: AttachFileService,
    private colorLabelService: ColorLabelService,
  ) {}

  async ngOnInit(): Promise<void> {
    if (this.importData == null) {
      this.importService.getImports().then(res => {
        this.importData = res;
      });
    }
    if (this.currentBucket) {
      this.facilityDetails = {
        id: this.currentBucket?.facilityId,
        name: this.currentBucket.facility,
      };
      this.toggleDefaultLogs();
      this.presetFilter();
      this.bucketColor = this.currentBucket.bucket_color ? this.currentBucket.bucket_color : '#ffffff';
      this.currentUser = this.commonFunctions.currentUser;
      this.onBucketSearch(true);
      if (this.focusNoteId !== undefined && this.focusNoteId !== null) {
        this.focusedNoteId = this.focusNoteId;
      }

      this.setCopyLinkUrl();
    }
    this.edit_color_permissions = this.colorLabelService.getEditColorPermission();
  }

  copyToClipboard(value: string, moduleName: string): void {
    this.clipboard.copy(value);
    this.toastrService.show('', moduleName + ' copied to your clipboard!', { duration: 2000, status: 'success' });
  }

  ngOnDestroy() {
    this.showSaveBucketColorBtn = false;
    this.toggleDefaultLogs();
    this.arDetailsService.bucketInfoFilter.search = null;
    this.noteService.notesStatuses.find(item => item.value === 'Bucket Notes').isDefault = true;
  }

  onChangeBucketColor($event) {
    const previousColor: string = this.bucketColor;
    this.showSaveBucketColorBtn = true;
    this.bucketColor = $event;
    this.saveBucketColor(previousColor);
  }

  saveBucketColor(oldColor: string) {
    const event = {
      message: '',
      balance_id: this.currentBucket.balance_id,
      bucket_name: this.currentBucket.bucket_name,
      color: this.bucketColor,
      label: this.colorList.find(el => el.hex_color === this.bucketColor),
    };
    event.label['label_date'] = moment().format('MM/DD/YY');
    this.arDetailsService
      .editSingleBucketColor(
        this.currentBucket.balance_id,
        this.currentBucket.bucket_name,
        this.bucketColor,
        this.currentBucket.periodDate.toString(),
      )
      .then(result => {
        this.showSaveBucketColorBtn = false;
        this.arDetailsService.colorLoader = false;
        event.message = result.message;
        this.onColorChange.emit(event);
        this.onBucketSearch();
      })
      .catch(err => {
        this.bucketColor = oldColor;
      });
  }

  onBucketNoteAdd($event) {
    if ($event.success) {
      this.onNoteSave.emit({
        currentBucket: this.currentBucket,
        note_message: $event.note_message,
        note_id: $event.note_id,
        res_message: $event.res_message,
      });
      this.onBucketSearch();
    }
  }

  onBucketFileAttach($event) {
    const curDate = new Intl.DateTimeFormat('en', {
      year: 'numeric',
      minute: 'numeric',
      hour: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour12: true,
      timeZone: 'GMT',
    })
      .format(new Date())
      .replace(/,/g, '')
      .replace(/ ([^ ]*)$/, '$1');
    if (!this.logList) {
      this.logList = [
        {
          replaceId: $event.replaceId,
          type: $event.type,
          notable_id: this.currentBucket.balance_id,
          notable_bucket: this.currentBucket.bucket_name,
          notable_bucket_date: this.currentBucket.periodDate.toString(),
          user_id: this.commonFunctions.currentUser.id,
          category: 'Attach File',
          note: 'Uploading ' + $event.file.name,
          file: $event.file,
          progress: true,
        },
      ];
    } else {
      this.logList = [
        {
          replaceId: $event.replaceId,
          type: $event.type,
          notable_id: this.currentBucket.balance_id,
          notable_bucket: this.currentBucket.bucket_name,
          notable_bucket_date: this.currentBucket.periodDate.toString(),
          user_id: this.commonFunctions.currentUser.id,
          category: 'Attach File',
          note: 'Uploading ' + $event.file.name,
          file: $event.file,
          progress: true,
        },
        ...this.logList,
      ];
    }
  }

  onBucketFileAttachFail() {
    this.attachFileFail = true;
    this.onBucketSearch();
  }

  onBucketFileAttachFinish() {
    this.attachFileFinish = true;
    this.onBucketSearch();
  }

  onBucketFileAttachDelete() {
    this.attachFileDelete = true;
    this.onBucketSearch();
  }

  onBucketFileAttachCancel() {
    [, ...this.logList] = this.logList;
  }

  onBucketSearch(init = false) {
    this.memoriseFilter();
    if (init && this.balanceData) {
      this.processBucketSearch(this.balanceData);
      this.logListLoader = false;
    } else {
      this.arDetailsService
        .getBucketBalance(this.currentBucket.balance_id, this.currentBucket.bucket_name)
        .then(results => {
          this.processBucketSearch(results);
        })
        .finally(() => {
          this.logListLoader = false;
        });
    }
  }

  processBucketSearch(results) {
    results = this.convertBucketLog(results.bucket_info);
    this.logList = results?.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
  }

  async getLogs() {
    try {
      const balanceBucketsData = await this.arDetailsService.getBucketBalance(
        this.currentBucket.balance_id,
        this.currentBucket.bucket_name,
      );
      const results = this.convertBucketLog(balanceBucketsData.bucket_info) as any[];
      this.logList = results?.filter(log => !log.deleted_at || log.category === 'Workflow logs');
    } finally {
      this.logListLoader = false;
    }
  }

  memoriseFilter() {
    const singleBucketFilter = `arAgingSingleBucketAttachSorting-${this.commonFunctions.currentUser.id}`;
    StorageService.setItem(singleBucketFilter, JSON.stringify(this.arDetailsService.bucketInfoFilter.categories));
  }

  presetFilter() {
    const preselectedName = `arAgingSingleBucketAttachSorting-${this.commonFunctions.currentUser.id}`;
    const preselected = StorageService.getItem(preselectedName);
    let result;
    if (!preselected) {
      const oldPreselectedName = `arAgingSingleBucketSorting-${this.commonFunctions.currentUser.id}`;
      const oldPreselected = StorageService.getItem(oldPreselectedName);
      if (oldPreselected) {
        result = JSON.parse(oldPreselected);
        result = [...result, 'Bucket attachments'];
        StorageService.removeItem(`arAgingSingleBucketSorting-${this.commonFunctions.currentUser.id}`);
      }
    } else {
      result = JSON.parse(preselected);
    }
    if (preselected && preselected.length > 0) {
      this.arDetailsService.bucketInfoFilter.categories = result;
      this.noteService.notesStatuses.forEach(item => {
        if (result.includes(item.value)) {
          return (item.isDefault = true);
        } else {
          return (item.isDefault = false);
        }
      });
    } else {
      const categoriesToSetAsDefault = ['Bucket Notes', 'Bucket attachments', 'Bucket logs'];
      this.arDetailsService.bucketInfoFilter.categories = categoriesToSetAsDefault;
      categoriesToSetAsDefault.forEach(category => {
        const noteStatus = this.noteService.notesStatuses.find(item => item.value === category);
        if (noteStatus) {
          noteStatus.isDefault = true;
        }
      });
    }
  }

  onTaskCreate($event) {
    const date = new Date();
    let noteType = '';
    if ($event.type) {
      noteType = $event.type;
    }
    const createTask: CreateTask = {
      association: 'bucket',
      bucket_name: this.currentBucket.bucket_name,
      resident_id: this.currentBucket.balanceResident.id.toString(),
      balance_id: this.currentBucket.balance_id.toString(),
      owner_id: JSON.parse(StorageService.getItem('ARP-user')).id.toString(),
      due_date: this.datePipe.transform($event.due_date, 'yyyy-MM-dd'),
      name: this.commonFunctions.stripTags($event.note).slice(0, 100),
      description: `This is a reminder to follow up on this Note from ${this.datePipe.transform(
        date,
        'MM/dd/yyyy',
      )}:<br><br>
        <blockquote>${$event.note} </blockquote>`,
    };
    if (noteType) {
      switch (noteType) {
        case 'balance':
          createTask.association = 'balance';
          createTask.bucket_name = '';
          break;
        case 'resident':
          createTask.association = 'resident';
          createTask.balance_id = '';
          createTask.bucket_name = '';
          break;
        case 'task':
          createTask.association = 'balance';
          createTask.bucket_name = '';
          break;
        default:
          break;
      }
    }
    this.inboxService.inboxCreateTask(createTask).then(res => {
      this.noteList.taskData = res;
      this.toastrService.show('', 'Task was created successfully!', { duration: 2000, status: 'success' });
    });
  }

  onSaveEditNote($event) {
    // TODO add save edit request
  }

  onDeleteNote($event) {
    if ($event.success) {
      this.onNoteDelete.emit({ currentBucket: this.currentBucket, note_id: $event.note_id });
    }
  }

  onEditBucketNote($event) {
    if ($event.success) {
      this.onNoteEdit.emit({
        currentBucket: this.currentBucket,
        note_id: $event.note_id,
        note_message: $event.note_message,
      });
    }
  }

  onDeleteBucketNote($event) {
    // TODO on delete note
  }

  toggleDefaultLogs() {
    const defaultCategories = ['Balance Notes', 'Resident Notes', 'EMR Notes', 'Task Notes'];
    this.noteService.notesStatuses.forEach(item => {
      if (defaultCategories.includes(item.value)) {
        item.isDefault = !item.isDefault;
      }
    });
  }

  bucketEvent(data: any) {
    this.bucketWorkflowEvent.emit(data);
  }

  onChangeColor($event: any) {
    this.onBucketChangeColor.emit($event);
  }

  private convertBucketLog(results: any): object[] {
    if (results?.length > 0) {
      results.forEach(log => {
        if (log.category === 'Bucket Notes') {
          if (this.currentBucket) {
            if (log.category === 'Bucket Notes') {
              if (this.currentBucket.payer && this.currentBucket.payer.desc) {
                log['payer_desc'] = this.currentBucket.payer.desc;
              }
            }
          }
          log['bucket_balance'] = log.balance_total;
          log['bucket_name_current'] = log.bucket_name;
          log['note'] = log.message;
          log['user'] = { id: log.user_id, first_name: log.created_by };
        }
        if (log.category === 'Bucket logs') {
          if (this.currentBucket) {
            log['payer_desc'] = this.currentBucket.payer.desc;
          }
        }
        if (log.category === 'Attach File') {
          if (this.currentBucket) {
            log['payer_desc'] = this.currentBucket.payer.desc;
          }
          log['user'] = { id: log.user_id, first_name: log.created_by };
        }
      });
    }
    return results;
  }

  onBucketCreateTask() {
    this.onCreateTaskForBucket.emit(this.currentBucket);
  }

  loadBucketDetail() {
    this.onBucketSearch();
  }

  onApplyColorLabelChanges($event: { editMode: boolean; reorderMode: boolean }) {
    this.onBucketSearch(false);
  }

  protected readonly JSON = JSON;
  setCopyLinkUrl() {
    this.copyLinkUrl = this.constructCopyUrl();
  }

  copyLink($event, Id) {
    $event.preventDefault();
    const fullUrl = this.constructCopyUrl();
    this.attachFileService.copyLink(fullUrl);
    this.toastrService.show('', 'Link copied to your clipboard!', {
      duration: 2000,
      status: 'success',
    });
  }

  private constructCopyUrl(): string {
    const urlSegment = '/pages/ar-aging';
    const queryParams: any = {
      bucket_id: this.currentBucket.balance_id,
      company_code: this.commonFunctions.currentUser.company.external_id,
      bucket_name: this.currentBucket.bucket_name,
    };
    if (this.focusNoteId !== undefined) {
      queryParams.note_id = this.focusNoteId;
    }
    const urlTree = this.router.createUrlTree([urlSegment], { queryParams });
    return `${window.location.origin}${this.router.serializeUrl(urlTree)}`;
  }
}
