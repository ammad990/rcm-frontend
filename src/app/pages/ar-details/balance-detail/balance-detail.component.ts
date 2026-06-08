import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { ArDetails, BalanceListItem } from '../../../@core/data/ar-details';
import { UntypedFormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { NotesData } from '../../../@core/data/notes';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { CreateTask, InboxData } from '../../../@core/data/inbox';
import { DatePipe } from '@angular/common';
import { CommonFunctions } from '../../../@core/data/common';
import { StorageService } from '../../../@core/utils/storage.service';
import { ColorObject } from '../../../exportComponents/color-label/model';
import { FacilityDetails } from '../../../@core/data/facilitie';
import { Router } from '@angular/router';
import { AttachFileService } from '../../../@core/mock/attach-file.service';
import { Clipboard } from '@angular/cdk/clipboard';
import { ColorLabelService } from '../../../@core/mock/color-label.service';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-balance-detail',
  templateUrl: './balance-detail.component.html',
  styleUrls: ['./balance-detail.component.scss'],
})
export class BalanceDetailComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() balanceData: BalanceListItem;
  @Input() statusList;
  @Input() focusNoteId;
  @Input() colorList: Array<ColorObject> = [];
  @Input() getBalanceWorkflows: boolean = false;
  @Output() onTaskRedirect: EventEmitter<number> = new EventEmitter<number>();
  @Output() onNewNote: EventEmitter<any> = new EventEmitter<any>();
  @Output() onEditCurrentNote: EventEmitter<any> = new EventEmitter<any>();
  @Output() onDeleteNote: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('textSearch') textSearch: ElementRef;
  @ViewChild('confirmSaveNote') confirmSaveNote: TemplateRef<any>;
  @ViewChild('myElement', { static: true }) myElementRef: ElementRef;
  @ViewChild('balanceNotePopover') balanceNotePopover: ElementRef;
  @ViewChild('bucketNotePopover') bucketNotePopover: ElementRef;
  @ViewChild('residentNotePopover') residentNotePopover: ElementRef;
  @ViewChild('emrNotePopover') emrNotePopover: ElementRef;
  @ViewChild('taskNotePopover') taskNotePopover: ElementRef;
  @ViewChild('bucketLogNotePopover') bucketLogNotePopover: ElementRef;
  @ViewChild('taskLogNotePopover') taskLogNotePopover: ElementRef;
  @ViewChild('workflowLogNotePopover') workflowLogNotePopover: ElementRef;
  @ViewChild('bucketAttachmentsNotePopover') bucketAttachmentsNotePopover: ElementRef;
  @ViewChild('balanceAttachmentsNotePopover') balanceAttachmentsNotePopover: ElementRef;
  @Output() bucketWorkflowEvent: EventEmitter<any> = new EventEmitter();
  @Output() onColorChange: EventEmitter<any> = new EventEmitter();
  @Output() onCreateTaskForBalance: EventEmitter<any> = new EventEmitter();
  @Output() onBalanceChangeColor: EventEmitter<any> = new EventEmitter();
  @Output() noteChanged = new EventEmitter<boolean>();
  disabledText: string = 'You currently don’t have permission to edit the colors and labels. \n Ask an Admin to do this for you, or to give you permission';
  edit_color_permissions: boolean = false;
  private subscriptions$ = new Subscription();
  showTextEditor: boolean = true;
  newNote = {
    show: false,
    loading: false,
    send: false,
  };
  logsList;
  selectedItem: string[] = [];
  searchControl = new UntypedFormControl();
  _loading = true;
  attachFileFail: boolean = false;
  attachFileFinish: boolean = false;
  attachFileDelete: boolean = false;
  balanceColor: string | undefined;
  currentUser;
  currentDate = new Intl.DateTimeFormat('en', {
    year: 'numeric',
    minute: 'numeric',
    second: 'numeric',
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

  set loading(value: boolean) {
    this._loading = value;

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

  get loading(): boolean {
    return this._loading;
  }

  editingNote: { noteId: number; message: string; type?: string };
  hasDeleteNote: boolean;
  isAttachingFile: boolean = false;
  facilityDetails: FacilityDetails;
  taskData;
  copyLinkUrl: string = '';
  constructor(
    private balanceService: ArDetails,
    public noteService: NotesData,
    private toastrService: NbToastrService,
    private datePipe: DatePipe,
    private inboxService: InboxData,
    public commonService: CommonFunctions,
    public dialogService: NbDialogService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private attachFileService: AttachFileService,
    private clipboard: Clipboard,
    private colorLabelService: ColorLabelService,
  ) {}

  ngAfterViewInit() {}

  ngOnInit(): void {
    this.balanceColor = this.balanceData.balance_color;
    this.currentUser = this.commonService.currentUser;
    this.presetFilter();
    this.facilityDetails = this.balanceData.facility;
    if (this.balanceData && this.balanceData.policy_number) {
      this.balanceData.policy_number_formatted = this.showPolicyNumber(
        this.balanceData.policy_number,
        !!(this.balanceData.insurance_co || this.balanceData['insurance']),
      );
    }
    this.balanceService.getBalanceInfo(this.balanceData.id).then(results => {
      // setTimeout(() => {
      results = this.convertBucketLog(results);
      this.logsList = results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
      this.hasDeleteNote = results.some(log => log.deleted_at);
      this.loading = false;
      // }, 100);
    });
    this.subscriptions$.add(
      this.searchControl.valueChanges.pipe(distinctUntilChanged(), debounceTime(600)).subscribe((value: string) => {
        if (value) {
          this.balanceService.balanceInfoFilter.search = value;
        } else {
          this.balanceService.balanceInfoFilter.search = null;
        }
        this.balanceService.getBalanceInfo(this.balanceData.id).then(results => {
          results = this.convertBucketLog(results);
          this.logsList =
            results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
        });
      }),
    );
    this.edit_color_permissions = this.colorLabelService.getEditColorPermission();
    this.cdr.detectChanges();
    this.setCopyLinkUrl();
  }

  copyToClipboard(value: string, moduleName: string): void {
    this.clipboard.copy(value);
    this.toastrService.show('', moduleName + ' copied to your clipboard!', { duration: 2000, status: 'success' });
  }

  ngOnDestroy() {
    this.subscriptions$.unsubscribe();
    this.balanceService.balanceInfoFilter.search = null;
    // this.balanceService.balanceInfoFilter.categories = [];
  }

  sendNewFile($event) {
    this.onBucketFileAttach({
      balanceId: this.balanceData.id,
      file: $event,
    });
    this.isAttachingFile = true;
  }

  onBucketFileAttach($event) {
    const curDate = new Intl.DateTimeFormat('en', {
      year: 'numeric',
      minute: 'numeric',
      hour: 'numeric',
      second: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour12: true,
      timeZone: 'GMT',
    })
      .format(new Date())
      .replace(/,/g, '')
      .replace(/ ([^ ]*)$/, '$1');
    if (!this.logsList) {
      this.logsList = [
        {
          replaceId: $event.replaceId,
          type: $event.type,
          notable_id: this.balanceData.id,
          notable_bucket: null,
          user_id: this.commonService.currentUser.id,
          category: 'Attach File',
          note: 'Uploading ' + $event.file.name,
          file: $event.file,
          progress: true,
        },
      ];
    } else {
      this.logsList = [
        {
          replaceId: $event.replaceId,
          type: $event.type,
          notable_id: this.balanceData.id,
          notable_bucket: null,
          user_id: this.commonService.currentUser.id,
          category: 'Attach File',
          note: 'Uploading ' + $event.file.name,
          file: $event.file,
          progress: true,
        },
        ...this.logsList,
      ];
    }
  }

  onBucketFileAttachFail() {
    this.attachFileFail = true;
    this.onActivityFilter();
    this.isAttachingFile = false;
    this.loading = false;
  }

  onBucketFileAttachFinish() {
    this.attachFileFinish = true;
    this.onActivityFilter();
    this.isAttachingFile = false;
    this.loading = false;
  }

  onBucketFileAttachDelete() {
    this.attachFileDelete = true;
    this.onActivityFilter();
    this.isAttachingFile = false;
    this.loading = false;
  }

  onBucketFileAttachCancel() {
    [, ...this.logsList] = this.logsList;
    this.isAttachingFile = false;
  }

  convertBucketLog(results): object[] {
    if (results.length > 0) {
      results.forEach(log => {
        if (log.category === 'Bucket Notes') {
          if (this.balanceData) {
            if (log.category === 'Bucket Notes') {
              if (this.balanceData.payer && this.balanceData.payer.desc) {
                log['payer_desc'] = this.balanceData.payer.desc;
              }
            }
          }
          log['bucket_balance'] = log.balance_total;
          log['bucket_name_current'] = log.bucket_name;
          log['note'] = log.message;
          log['user'] = { id: log.user_id, first_name: log.created_by };
        }
        if (log.category === 'Bucket logs') {
          if (this.balanceData) {
            log['payer_desc'] = this.balanceData.payer.desc;
          }
        }
        if (log.category === 'Attach File') {
          if (this.balanceData) {
            log['payer_desc'] = this.balanceData.payer.desc;
          }
          log['user'] = { id: log.user_id, first_name: log.created_by };
        }
      });
    }
    return results;
  }

  onActivityFilter() {
    this.memoriseFilter();
    this.balanceService.getBalanceInfo(this.balanceData.id).then(results => {
      results = this.convertBucketLog(results);
      this.logsList = results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
    });
  }

  redirectToTask($event) {}

  onEditNote($event) {
    this.editingNote = $event;
    if (this.editingNote.message === '') {
      this.dialogService.open(this.confirmSaveNote, this.commonService.dialogConfig);
    } else {
      this.onSaveEditNote();
    }
  }

  private updateLogsList(noteId: string | number) {
    this.logsList = this.logsList.filter(log => log.id !== noteId);
  }

  async onSaveEditNote($event?, ref?) {
    if (this.editingNote.message !== '') {
      if (this.editingNote.type && this.editingNote.type === 'bucket') {
        let taskID = '';
        if (this.taskData) {
          taskID = this.taskData.task_id;
        }
        this.noteService.editBucketNote(this.editingNote.noteId, this.editingNote.message, taskID).then(res => {
          this.taskData = null;
          this.logsList.find(log => log.id === this.editingNote.noteId).message = this.editingNote.message;
          this.logsList.find(log => log.id === this.editingNote.noteId).note = this.editingNote.message;
          this.logsList.find(log => log.id === this.editingNote.noteId).isUpdate = true;
          this.commonService.showSuccessToasterMessage(res.message);
          this.onEditCurrentNote.emit({
            balanceData: this.balanceData,
            note_id: this.editingNote.noteId,
            note_message: this.editingNote.message,
          });
          this.refreshBalanceDetailData();
          ref && ref.close();
        });
      } else {
        let taskID = '';
        if (this.taskData) {
          taskID = this.taskData.task_id;
        }
        try {
          const res = await this.noteService.editNote(this.editingNote.noteId, this.editingNote.message, taskID);
          const edited = this.logsList.find(log => log.id === this.editingNote.noteId);
          if (edited) {
            edited.message = this.editingNote.message;
            edited.note = this.editingNote.message;
            edited.isUpdate = true;
          }
          this.commonService.showSuccessToasterMessage(res.message);
          this.onEditCurrentNote.emit({
            balanceData: this.balanceData,
            note_id: this.editingNote.noteId,
            note_message: this.editingNote.message,
          });
          ref?.close();
        } catch (err) {
          console.error('Edit failed', err);
        }
      }
    } else {
      this.onDeleteNote.emit({ balanceData: this.balanceData, note_id: this.editingNote.noteId });
      if (this.editingNote.noteId) {
        if (this.editingNote.type && this.editingNote.type === 'bucket') {
          this.noteService.deleteBucketNote(this.editingNote.noteId).then(res => {
            this.getBalanceInfo();
            this.commonService.showSuccessToasterMessage(res.message);
            this.updateLogsList(this.editingNote.noteId);
            ref && ref.close();
          });
        } else {
          this.noteService.deleteNote(this.editingNote.noteId).then(res => {
            this.getBalanceInfo();
            this.commonService.showSuccessToasterMessage(res.message);
            if (res?.success) {
              this.updateLogsList(this.editingNote.noteId);
            }
            ref && ref.close();
          });
        }
      } else {
        this.getBalanceInfo();
        ref && ref.close();
      }
    }
  }

  whenWorkFlowEvent() {
    this.getBalanceInfo();
  }

  getBalanceInfo() {
    this.balanceService.getBalanceInfo(this.balanceData.id).then(results => {
      results = this.convertBucketLog(results);
      this.logsList = results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
      this.hasDeleteNote = true;
    });
  }

  sendNewNote(note) {
    let taskID = '';
    if (this.taskData) {
      taskID = this.taskData.task_id;
    }
    if (!this.logsList) this.logsList = [];
    this.newNote.loading = true;
    this.noteService.addBalanceNote(this.balanceData.id, note, taskID).then(res => {
      this.taskData = null;
      this.toastrService.show('', res.message, { duration: 2000, status: 'success' });
      this.onNewNote.emit({
        balanceData: this.balanceData,
        note_id: res.note_id,
        note_message: note,
      });
      const curDate = new Intl.DateTimeFormat('en', {
        year: 'numeric',
        minute: 'numeric',
        hour: 'numeric',
        second: 'numeric',
        month: '2-digit',
        day: '2-digit',
        weekday: 'short',
        hour12: true,
        timeZone: 'GMT',
      })
        .format(new Date())
        .replace(/,/g, '')
        .replace(/ ([^ ]*)$/, '$1');
      this.refreshBalanceDetailData();
      this.newNote.loading = false;
      this.newNote.send = true;
      this.newNote.show = false;
    });
  }

  toggleShowPassword() {
    this.searchControl.setValue('');
    this.textSearch.nativeElement.focus();
  }

  onCreateTask($event) {
    const date = new Date();
    const createTask: CreateTask = {
      association: 'balance',
      resident_id: this.balanceData.resident.id.toString(),
      balance_id: this.balanceData.id.toString(),
      owner_id: JSON.parse(StorageService.getItem('ARP-user')).id.toString(),
      due_date: this.datePipe.transform($event.due_date, 'yyyy-MM-dd'),
      name: this.commonService.stripTags($event.note).slice(0, 100),
      description: `This is a reminder to follow up on this Note from ${this.datePipe.transform(
        date,
        'MM/dd/yyyy',
      )}:<br><br>
        <q>${$event.note} </q>`,
    };
    this.inboxService.inboxCreateTask(createTask).then(res => {
      this.taskData = res;
      this.toastrService.show('', 'Task was created successfully!', { duration: 2000, status: 'success' });
    });
  }

  showPolicyNumber(policy_number, insurance?: boolean): string {
    const policyArr = policy_number.split(',');
    const newData = policyArr.map(i => {
      if (i.includes('(')) {
        const iArray: string[] = i.split('');
        const index = iArray.findIndex(q => q === '(');
        if (index !== 0) {
          iArray[0] = `<b>${iArray[0]}`;
          iArray[index] = `</b> ${iArray[index]}`;
          i = iArray.join('');
        }
      } else {
        i = `<b>${i}</b>`;
      }
      return i;
    });
    newData[0] = insurance ? ` (<b>policy: </b> ${newData[0]})` : `<b>Policy: </b> ${newData[0]}`;
    return newData.join(',');
  }

  presetFilter() {
    const preselectedName = `arAgingSingleBalanceAttachSorting-${this.commonService.currentUser.id}`;
    const preselected = StorageService.getItem(preselectedName);
    let result;
    if (!preselected) {
      const oldPreselectedName = `arAgingSingleBalanceSorting-${this.commonService.currentUser.id}`;
      const oldPreselected = StorageService.getItem(oldPreselectedName);
      if (oldPreselected) {
        result = JSON.parse(oldPreselected);
        result = [...result, 'Balance attachments'];
        StorageService.removeItem(`arAgingSingleBalanceSorting-${this.commonService.currentUser.id}`);
      }
    } else {
      result = JSON.parse(preselected);
    }
    if (preselected && preselected.length > 0) {
      this.balanceService.balanceInfoFilter.categories = result;
    } else {
      this.balanceService.balanceInfoFilter.categories = [
        'Balance Notes',
        'Balance attachments',
        'Resident Notes',
        'EMR Notes',
        'Task Notes',
        'Bucket logs',
      ];
    }
    this.selectedItem = this.balanceService.balanceInfoFilter.categories;
    this.noteService.notesStatuses.forEach(item => {
      if (this.balanceService.balanceInfoFilter.categories.includes(item.value)) {
        return (item.isDefault = true);
      } else {
        return (item.isDefault = false);
      }
    });
  }

  memoriseFilter() {
    const singleBucketFilter = `arAgingSingleBalanceAttachSorting-${this.commonService.currentUser.id}`;
    StorageService.setItem(singleBucketFilter, JSON.stringify(this.selectedItem));
    this.balanceService.balanceInfoFilter.categories = this.selectedItem;
  }

  get tooltips() {
    return {
      'Balance Notes': this.balanceNotePopover,
      'Bucket Notes': this.bucketNotePopover,
      'Resident Notes': this.residentNotePopover,
      'EMR Notes': this.emrNotePopover,
      'Task Notes': this.taskNotePopover,
      'Bucket logs': this.bucketLogNotePopover,
      'Task logs': this.taskLogNotePopover,
      'Workflow logs': this.workflowLogNotePopover,
      'Bucket attachments': this.bucketAttachmentsNotePopover,
      'Balance attachments': this.balanceAttachmentsNotePopover,
    };
  }

  bucketEvent(data: any) {
    this.bucketWorkflowEvent.emit(data);
  }

  onChangeBucketColor(hex_color: any) {
    if (!this.logsList) this.logsList = [];
    const event = {
      message: '',
      balance_id: this.balanceData.id,
      color: hex_color,
      label: this.colorList.find(el => el.hex_color === hex_color),
      old_color: this.balanceColor,
    };
    this.balanceColor = hex_color;
    this.balanceService
      .balanceColorUpdate(this.balanceData.id, hex_color)
      .then(res => {
        this.balanceService.colorLoader = false;
        event['label']['label_date'] = res.label_date;
        this.onColorChange.emit(event);

        if (this.selectedItem.indexOf('Bucket logs') === -1) {
          return;
        }
        this.refreshBalanceDetailData();
      })
      .catch(err => {
        this.balanceColor = event.old_color;
      });
  }

  onApplyColorLabelChanges($event: { editMode: boolean; reorderMode: boolean }) {
    this.refreshBalanceDetailData();
  }

  refreshBalanceDetailData() {
    this.balanceService.getBalanceInfo(this.balanceData.id).then(results => {
      results = this.convertBucketLog(results);
      this.logsList = results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
      this.hasDeleteNote = results.some(log => log.deleted_at);
      this.loading = false;
    });
  }

  onBalanceCreateTaskEmit($event) {
    this.onCreateTaskForBalance.emit($event);
  }

  onChangeColor($event: any) {
    this.onBalanceChangeColor.emit($event);
  }

  loadNoteDetail() {
    this.refreshBalanceDetailData();
  }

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

  constructCopyUrl(): string {
    const urlSegment = '/pages/ar-aging';
    const queryParams: any = {
      balance_id: this.balanceData.id,
      company_code: this.commonService.currentUser.company.external_id,
    };
    if (this.focusNoteId != undefined) {
      queryParams.note_id = this.focusNoteId;
    }
    const urlTree = this.router.createUrlTree([urlSegment], { queryParams });
    return `${window.location.origin}${urlTree.toString()}`;
  }
}
