import {
  AfterViewInit,
  Component,
  EventEmitter,
  Inject,
  Input,
  OnInit,
  Output,
  ViewChild,
  ElementRef,
  OnDestroy,
  TemplateRef,
  HostListener,
} from '@angular/core';
import { UserData, UserItem } from '../../../@core/data/users';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { NbDateService, NbDialogRef, NbDialogService, NbToastrService } from '@nebular/theme';
import { CreateTask, InboxData, InboxStorageEnum } from '../../../@core/data/inbox';
import { DatePipe } from '@angular/common';
import { LocalDataSource } from 'angular2-smart-table';
import { APP_CONFIG, AppConfig } from '../../../app-config.module';
import { WorkflowService } from '../../../@core/mock/workflow.service';
import { CommonFunctions } from '../../../@core/data/common';
import { ArDetails } from '../../../@core/data/ar-details';
import { StatusesData } from '../../../@core/data/statuses';
import { StorageService } from '../../../@core/utils/storage.service';
import { MentionNoteComponent } from '../../../exportComponents/mention-note/mention-note.component';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { NotesData, NoteTitle } from '../../../@core/data/notes';
import { Router } from '@angular/router';
import { AttachFileService } from '../../../@core/mock/attach-file.service';
import { ImportData } from '../../../@core/data/import';
import { FacilityDetails } from '../../../@core/data/facilitie';
import { Clipboard } from '@angular/cdk/clipboard';
import { Subscription } from 'rxjs';
import * as moment from 'moment';

@Component({
  standalone: false,
  selector: 'ngx-edit-task',
  templateUrl: './edit-task.component.html',
  styleUrls: ['./edit-task.component.scss'],
})
export class EditTaskComponent implements OnInit, AfterViewInit, OnDestroy {
  private subscriptions$ = new Subscription();
  form: UntypedFormGroup;
  statuses = ['Done', 'Working', 'Stuck'];
  editable: boolean;
  task: any;
  currentUser: UserItem;
  logsTable = new LocalDataSource([]);
  commentsTable = new LocalDataSource([]);
  canComment: boolean = true;
  userList: UserItem[];
  canEditDueDate: boolean;
  buttonSubmit: boolean;
  statusList;
  isSeeMore: boolean = true;
  newNote = {
    show: false,
    loading: false,
    send: false,
  };
  logsList;
  tooltips = {};
  isAttachingFile: boolean = false;
  _logListLoader: boolean = true;
  attachFileFail: boolean = false;
  attachFileFinish: boolean = false;
  attachFileDelete: boolean = false;
  fileUploadType = 'task';
  today: Date;
  @Output() noteChanged = new EventEmitter<boolean>();

  taskLoader: boolean = true;

  taskResidentName;
  taskContactPerson;
  taskInfoAccordion: boolean = true;
  taskAssociationAccordion: boolean = true;
  columnStorageName: string = 'inboxAccordionSetting';
  savedAccordionSettings;
  dcDate = '';
  admitDate = '';
  workflowResidentName;
  dobDate = '';
  taskAssociationIcon;
  bucketPeriod;
  bucketPeriodDate;
  bucketBalance;
  taskAssociationLabel;
  showTaskAssociationCard: boolean = false;
  showTextEditor: boolean = true;
  statusChangeData;
  changedStatus;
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
      this.isAttachingFile = false;
    }
  }

  get logListLoader(): boolean {
    return this._logListLoader;
  }

  notifysave = false;
  @Input() taskId: number;
  @Input() highlightNoteId: number;
  @Input() comingFromNotifcation: boolean;
  @Input() facilityId: number;
  @Input() dialogRef;
  @Input() highlightMention: boolean = false;
  @Output() onEditTask = new EventEmitter();
  @Output() onCloseEdit = new EventEmitter();
  @Output() onNewNote: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('tableLogs') tableLogs;
  @ViewChild('tableComments') tableComments;
  @ViewChild('mentionNote') mentionNote: MentionNoteComponent;
  @ViewChild('textSearch') textSearch: ElementRef;
  @ViewChild('taskNotePopover') taskNotePopover: ElementRef;
  @ViewChild('taskLogPopover') taskLogPopover: ElementRef;
  @ViewChild('taskAttachmentsNotePopover') taskAttachmentsNotePopover: ElementRef;
  @ViewChild('balanceNotePopover') balanceNotePopover: ElementRef;
  @ViewChild('bucketNotePopover') bucketNotePopover: ElementRef;
  @ViewChild('residentNotePopover') residentNotePopover: ElementRef;
  @ViewChild('emrNotePopover') emrNotePopover: ElementRef;
  @ViewChild('bucketLogNotePopover') bucketLogNotePopover: ElementRef;
  @ViewChild('workflowLogNotePopover') workflowLogNotePopover: ElementRef;
  @ViewChild('bucketAttachmentsNotePopover') bucketAttachmentsNotePopover: ElementRef;
  @ViewChild('balanceAttachmentsNotePopover') balanceAttachmentsNotePopover: ElementRef;
  @ViewChild('allTaskNotePopover') allTaskNotePopover: ElementRef;
  @ViewChild('allTaskAttachmentsNotePopover') allTaskAttachmentsNotePopover: ElementRef;
  @ViewChild('changeStatusRef', { static: true }) changeStatusRef!: TemplateRef<any>;
  @Output() onBalanceDetail: EventEmitter<number> = new EventEmitter();
  @Output() onBucketDetailModal: EventEmitter<number> = new EventEmitter();
  @Output() onDeleteNote: EventEmitter<any> = new EventEmitter();
  @Output() onDataLoad: EventEmitter<any> = new EventEmitter();
  @Input() importData;
  taskData;
  public allNotesTypes: Array<NoteTitle> | [] = [];
  public editingNote: { noteId: number; message: string; type?: string };
  @Output() onEditCurrentNote: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('confirmSaveNote') confirmSaveNote: TemplateRef<any>;
  facilityDetails: FacilityDetails;
  public openTasksModal: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('editTask') editTaskRef: TemplateRef<any>;
  public taskEditId: number;
  public isTaskRefOpen: boolean = false;
  public taskNoteChanged: boolean = false;
  public taskRef: NbDialogRef<any>;
  showRecurTaskSection: boolean = false;
  isRecurringTask = false;
  constructor(
    private userService: UserData,
    public dateService: NbDateService<Date>,
    public inboxService: InboxData,
    private datePipe: DatePipe,
    private toastrService: NbToastrService,
    public commonFunctions: CommonFunctions,
    private adDetailService: ArDetails,
    private statusesService: StatusesData,
    public noteService: NotesData,
    @Inject(APP_CONFIG) public config: AppConfig,
    private router: Router,
    private attachFileService: AttachFileService,
    private importService: ImportData,
    private dialogService: NbDialogService,
    private workflowService: WorkflowService,
    private clipboard: Clipboard,
  ) {}

  searchControl = new UntypedFormControl();
  selectedItem: string[] = ['Task Notes', 'Task Logs', 'Task Attachments'];

  settings = {
    columns: {
      date: {
        title: 'Date',
        isFilterable: false,
        width: '150px',
        // valuePrepareFunction: (data) => this.datePipe.transform(data.date, 'yyyy-MM-dd'),
      },
      event: {
        title: 'Event',
        isFilterable: false,
        width: '120px',
      },
      detail: {
        title: 'Detail',
        isFilterable: false,
      },
      user: {
        title: 'Person',
        isFilterable: false,
        width: '120px',
        valuePrepareFunction: data => this.commonFunctions.getUserName(data.first_name, data.last_name),
      },
    },
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
  };
  conversationSettings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      date: {
        title: 'Date',
        isFilterable: false,
        width: '100px',
        // valuePrepareFunction: (data) => this.datePipe.transform(data.date, 'yyyy-MM-dd'),
      },
      message: {
        title: 'Comment',
        isFilterable: false,
        type: 'html',
        valuePrepareFunction: message => `<div class="edit-task-comment-col">${message}</div>`,
      },
      user: {
        title: 'Person',
        isFilterable: false,
        width: '120px',
        valuePrepareFunction: data => this.commonFunctions.getUserName(data.first_name, data.last_name),
      },
    },
    filters: false,
  };

  ngOnInit(): void {
    if (this.importData == null) {
      this.importService.getImports().then(res => {
        this.importData = res;
      });
    }
    this.today = this.dateService.addDay(this.dateService.today(), 0);
    this.statusList = this.statusesService.statusList.getValue();
    this.subscriptions$.add(
      this.searchControl.valueChanges.pipe(distinctUntilChanged(), debounceTime(600)).subscribe((value: string) => {
        if (value) {
          this.inboxService.inboxInfoFilter.search = value;
        } else {
          this.inboxService.inboxInfoFilter.search = '';
        }
        this.getTaskById(this.taskId);
      }),
    );
    this.initForm();
    setTimeout(() => {
      this.statusesService.getStatuses().then(res => {
        this.statusList = res;
        this.getTaskAssociation(this.taskId);
        this.commonFunctions.setLastPage('/pages/inbox');
      });
    }, 0);
    setTimeout(_ => {
      this.focusMentionNote();
    }, 100);
    this.getAccordionSettings();
  }

  ngAfterViewInit() {
    this.tooltips = {
      'Task Notes': this.taskNotePopover,
      WorkflowTaskNotes: this.allTaskNotePopover,
      WorkflowTaskAttachments: this.allTaskAttachmentsNotePopover,
      'Task Logs': this.taskLogPopover,
      'Balance Notes': this.balanceNotePopover,
      'Bucket Notes': this.bucketNotePopover,
      'Resident Notes': this.residentNotePopover,
      'EMR Notes': this.emrNotePopover,
      'Bucket logs': this.bucketLogNotePopover,
      'Workflow logs': this.workflowLogNotePopover,
      'Bucket attachments': this.bucketAttachmentsNotePopover,
      'Balance attachments': this.balanceAttachmentsNotePopover,
      'Task Attachments': this.taskAttachmentsNotePopover,
    };
  }

  ngOnDestroy(): void {
    this.inboxService.inboxInfoFilter.search = '';
    this.subscriptions$.unsubscribe();
  }

  focusMentionNote() {
    if (this.mentionNote !== undefined) {
      this.mentionNote.focus();
    } else {
      setTimeout(_ => {
        this.focusMentionNote();
      }, 100);
    }
  }

  getUsers(): void {
    this.userService.getUsers(this.facilityId).then(data => {
      this.userList = data.sort((a, b) => {
        if (a.first_name > b.first_name) {
          return 1;
        }
        if (a.first_name < b.first_name) {
          return -1;
        }
        // a должно быть равным b
        return 0;
      });
    });
  }

  getTaskAssociation(id) {
    this.inboxService
      .getTaskAssociation(id)
      .then(data => {
        if (data) {
          this.populateNoteTypes(data.association_label, data.workflow !== null);
          this.getTaskById(this.taskId);
        }
      })
      .catch(err => {
        this.getTaskById(this.taskId, true);
      });
  }

  populateNoteTypes(associationLabel: string, hasWorkflow: boolean = false) {
    if (associationLabel.includes('Bucket')) {
      associationLabel = 'Bucket';
    }
    this.allNotesTypes = this.inboxService.getNoteStatues(associationLabel, hasWorkflow);
    this.presetFilter();
  }

  getTaskById(id, getNoteTypes = false) {
    this.inboxService
      .inboxGetTask(id, this.dialogRef)
      .then(
        data => {
          if (data.workflow === null) {
            this.showRecurTaskSection = true;
          }
          if (data.is_recurring)  {
            this.isRecurringTask = true;
            let recurData = data.recurring?.recur_every
            ? JSON.parse(data.recurring.recur_every)
            : null;

            this.form.patchValue({
              recurCount: recurData?.count || 1,
              recurOption: recurData?.unit || 'day'
            });
          }
          this.applyTaskSettings(data);
          if (this.task && getNoteTypes) {
            this.populateNoteTypes(this.task.association_label, this.task.workflow !== null);
          }
        },
        errorDetail => {
          if (errorDetail.error.status === 404) {
            this.toastrService.show('', 'Oops! This task was deleted and cannot be accessed', {
              status: 'warning',
              destroyByClick: true,
              duration: 5000,
            });
          } else {
            this.toastrService.show(errorDetail.detail.join(' \n'), errorDetail.title, {
              status: 'danger',
              destroyByClick: true,
              duration: 5000,
            });
          }
          this.dialogRef.close();
          this.onCloseEdit.emit(true);
        },
      )
      .finally(() => {
        this.taskLoader = false;
        this.logListLoader = false;
      });
  }
  applyTaskSettings(data) {
    this.task = data;
    this.getPaidData(data);
    this.setAccordionProps();
    if (this.task.association_label == 'Facility') {
      this.showTaskAssociationCard = false;
      this.taskAssociationIcon = './assets/images/facility_icon.svg';
    } else if (this.task.association_label == 'Payer') {
      this.showTaskAssociationCard = false;
      this.taskAssociationIcon = './assets/images/payer_icon.svg';
    } else if (this.task.association_label == 'Payer Type' || this.task.association_label == 'PayerType') {
      this.showTaskAssociationCard = false;
      this.taskAssociationIcon = './assets/images/payer_type_icon.svg';
    } else if (this.task.association_label == 'Employee') {
      this.showTaskAssociationCard = false;
      this.taskAssociationIcon = './assets/images/employee_icon.svg';
    } else if (this.task.association_label == 'Company') {
      this.showTaskAssociationCard = false;
      this.taskAssociationIcon = './assets/images/company_icon.svg';
    }

    if (this.comingFromNotifcation && this.task.facility_id && this.task.facility_id > 0) {
      this.facilityId = this.task.facility_id;
    }

    if (this.task.status !== undefined && this.statusList !== null) {
      this.task.currentStatus = this.statusList.find(i => i.code === this.task.status);
    }

    if (this.task.resident?.admit) {
      this.admitDate = this.task.resident?.admit;
      this.admitDate = this.datePipe.transform(this.admitDate, 'M/d/yyyy') || '';
    }

    if (this.task.resident?.discharged_date) {
      this.dcDate = this.task.resident?.discharged_date;
      this.dcDate = this.datePipe.transform(this.dcDate, 'M/d/yyyy') || '';
    }

    if (this.task.resident?.birth_date) {
      this.dobDate = this.task.resident?.birth_date;
      this.dobDate = this.datePipe.transform(this.dobDate, 'M/d/yyyy') || '';
    }
    this.taskAssociationLabel = this.task.association_label;
    // Set Patient and Contact Person Name
    if (this.task.resident) {
      const firstName = this.task.resident.first_name;
      const lastName = this.task.resident.last_name;
      const residentId = this.task.resident.resident_id;
      this.workflowResidentName =
        this.commonFunctions.getUserName(this.task.resident.last_name, this.task.resident.first_name, true) +
        ' ' +
        this.task.resident.resident_id;
      this.taskResidentName = firstName
        ? this.commonFunctions.getUserName(lastName, firstName, true) + ' (' + residentId + ')'
        : this.commonFunctions.getUserName(lastName, firstName) + ' (' + residentId + ')';
      if (this.task.resident.contact_first_name || this.task.resident.contact_last_name) {
        this.taskContactPerson = this.task.resident.contact_first_name
          ? this.commonFunctions.getUserName(
              this.task.resident.contact_last_name,
              this.task.resident.contact_first_name,
              true,
            ) +
            ' (' +
            this.task.resident.contact_number +
            ')'
          : this.commonFunctions.getUserName(
              this.task.resident.contact_last_name,
              this.task.resident.contact_first_name,
            ) +
            ' (' +
            this.task.resident.contact_number +
            ')';
      }
    }
    if (this.task.association_label == 'Resident') {
      this.showTaskAssociationCard = true;
      this.taskAssociationIcon = './assets/images/resident_icon.svg';
      this.taskAssociationLabel = 'Patient';
    } else if (this.task.association_label == 'Balance') {
      this.showTaskAssociationCard = true;
      this.taskAssociationIcon = './assets/images/balance_icon.svg';
    } else if (this.task.association_label.includes('Bucket')) {
      this.taskAssociationIcon = './assets/images/solid_bucket.svg';
      this.showTaskAssociationCard = true;
      const currentBucket = this.task.currentBucket;
      let period = 0;
      if (!currentBucket.includes('current')) {
        period = parseInt(currentBucket.substring(7), 10);
      }
      this.bucketBalance = this.task.balance[currentBucket];
      this.bucketPeriod = period;
      this.bucketPeriodDate = this.commonFunctions.convertDate(
        period / 30,
        this.importData['color_shifted_at'] ? this.importData['color_shifted_at'] : this.importData['exported_at'],
        'MM/DD/YY h:mma',
      );
      this.taskAssociationLabel = `bucket ${currentBucket === 'current' ? 'current' : period}`;
    }

    this.facilityDetails = data.resident?.facility || this.task.facility || null;

    data.logs_list = this.convertBucketLog(data.logs_list);
    this.logsList = data.logs_list.filter(log => !log.deleted_at);
    const comments = this.task.notes.map(item => {
      item.date = this.adDetailService.getTimeForCurrentTimezone(item.created_at, 'MM/DD/YY hh:mma');
      return item;
    });
    const logs = this.task['logs'].map(item => {
      if (item.event === 'status') {
        item.detail = this.parseDetails(item.detail);
      }
      item.date = this.adDetailService.getTimeForCurrentTimezone(item.date, 'MM/DD/YY hh:mma');
      return item;
    });

    if (this.userList) {
      this.currentUser = this.userList.find(i => i.id === this.task.owner_id) || this.currentUser;
    }
    this.form.controls['status'].setValue(this.task.status);
    this.form.controls['owner_id'].setValue(this.task.owner.id);

    const currentUser = this.commonFunctions.currentUser;
    this.editable = this.inboxService.getEditTaskPermissions(this.task.owner.id, currentUser.id);
    this.getUsers();
    if (this.editable) {
      this.canEditDueDate = true;
      this.form.controls['due_date'].setValue(new Date(this.task.due_date));
    } else {
      this.canEditDueDate = false;
      this.form.controls['due_date'].setValue(this.commonFunctions.dateConvert(this.task.due_date));
    }
    this.checkSeeMore();
    if (this.notifysave) {
      this.toastrService.show('', 'Task was updated successfully!', {
        duration: 2000,
        status: 'success',
      });
      this.newNote.loading = false;
      this.notifysave = false;
    }
  }
  private convertBucketLog(results: any): object[] {
    if (results.length > 0) {
      results.forEach(log => {
        if (log.category === 'Attach File') {
          log['user'] = { id: log.user_id, first_name: log.created_by };
        }
        if (log.category === 'Bucket Notes') {
          log['bucket_balance'] = log.balance_total;
          log['bucket_name_current'] = log.bucket_name;
          log['note'] = log.message;
          log['user'] = { id: log.user_id, first_name: log.created_by };
        }

        if (
          (log.category === 'Bucket Notes' || log.category === 'Attach File' || log.category === 'Bucket logs') &&
          this.task.balance &&
          this.task.balance.payer
        ) {
          log['payer_desc'] = this.task.balance.payer.desc;
        }
      });
    }
    return results;
  }

  checkSeeMore() {
    setTimeout(_ => {
      const howTo = document.querySelector<HTMLElement>('.task-how');
      const seeMore = document.querySelector<HTMLElement>('.see-more');
      if (howTo && seeMore) {
        if (howTo.scrollHeight > howTo.clientHeight) {
          seeMore.style.display = 'block';
        } else {
          seeMore.style.display = 'none';
        }
      }
    }, 0);
  }

  highlightSelectedRow() {
    setTimeout(_ => {
      const curRow: HTMLElement | null = document.querySelector('angular2-smart-table tr.selected');
      if (curRow !== null) {
        curRow.style.border = '2px solid #FFC94D';
        curRow.style.setProperty('background', 'var(--transparent-warning-8, rgba(255, 170, 0, 0.08))', 'important');
        curRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  parseDetails(detail: string) {
    const data = detail.split('-->');
    if (this.statusList) {
      const from = this.statusList.find(i => i.code === parseInt(data[0], 10)).name;
      const to = this.statusList.find(i => i.code === parseInt(data[1], 10)).name;
      return from + ' > ' + to;
    }
  }

  initForm() {
    this.form = new UntypedFormGroup({
      status: new UntypedFormControl('', Validators.required),
      owner_id: new UntypedFormControl('', Validators.required),
      due_date: new UntypedFormControl(''),
      note: new UntypedFormControl(''),
      task_id: new UntypedFormControl(''),
      snooze: new UntypedFormControl(null),
      recurCount: new UntypedFormControl(1, [Validators.min(1), Validators.max(100)]),
      recurOption: new UntypedFormControl('day'),
    });
  }

  setStatus(status) {
    this.changedStatus = status;
    this.form.controls['status'].setValue(status);
     const params = {
      id: this.taskId,
      status: status,
      snooze: moment().unix(),
     }
     this.inboxService.checkStatusChange(params).then(
      (data) => {
        this.statusChangeData = data?.data;
        if(data?.alert) {
          this.openChangeStatus();
        } else {
          this.editSubmit(this.form.value);
          if (this.statusList) {
            this.task.currentStatus = this.statusList.find(i => i.code === status);
          }
        }
      },
      error => {
        this.toastrService.show(error.detail.join(' \n'), error.title, {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
      },
    );
  }

  setOwner(owner) {
    this.form.controls['owner_id'].setValue(owner);
    this.form.controls['note'].setValue(null);
    const currentUser = this.commonFunctions.currentUser;

    this.editable = this.inboxService.getEditTaskPermissions(owner, currentUser.id);
    this.editSubmit(this.form.value);
    this.task['owner'].id = owner;
    const taskData = { taskId: this.taskId, ownerId: owner };
    this.workflowService.updateTaskData(taskData);
  }

  setDueDate(duedate) {
    this.form.controls['due_date'].setValue(duedate);
    this.form.controls['note'].setValue(null);
    this.editSubmit(this.form.value);
  }

  seeMore() {
    const taskDiv = document.getElementsByClassName('task-div')[0];
    const seeMoreDiv = document.getElementsByClassName('see-more')[0];
    if (this.isSeeMore) {
      taskDiv.classList.remove('task-how');
      seeMoreDiv.innerHTML = 'See less';
    } else {
      taskDiv.classList.add('task-how');
      seeMoreDiv.innerHTML = 'See more';
    }
    this.isSeeMore = !this.isSeeMore;
  }

  sendNewNote(note) {
    this.newNote.loading = true;
    this.form.controls['note'].setValue(note);
    let taskID = '';
    if (this.taskData) {
      taskID = this.taskData.task_id;
      this.form.controls['task_id'].setValue(taskID);
    }
    this.inboxService
      .addTaskNote(this.taskId, this.form.value)
      .then(data => {
        this.taskData = null;
        this.form.patchValue({ note: '', task_id: '' });
        this.newNote.show = false;
        this.workflowService.updateNotesData({ taskId: this.taskId, note: data.task.notes });

        this.getTaskById(this.taskId);
        this.toastrService.show('', 'Task note was created successfully!', {
          duration: 2000,
          destroyByClick: true,
          status: 'success',
        });
        this.onNewNote.emit(this.newNote);
      })
      .catch(err => {
        this.newNote.loading = false;
        this.toastrService.danger('', err.message, { duration: 2000, destroyByClick: true, status: 'success' });
      })
      .finally(() => {
        this.newNote.loading = false;
      });
  }

  onCreateTask($event) {
    const date = new Date();
    const createTask: CreateTask = {
      association: 'balance',
      resident_id: this.task.resident_id?.toString(),
      balance_id: this.task.balance_id?.toString(),
      owner_id: JSON.parse(StorageService.getItem('ARP-user')).id.toString(),
      due_date: this.datePipe.transform($event.due_date, 'yyyy-MM-dd') || '',
      name: this.commonFunctions.stripTags($event.note).slice(0, 100),
      description: `This is a reminder to follow up on this Note from ${this.datePipe.transform(
        date,
        'MM/dd/yyyy',
      )}:<br><br>
        <q>${$event.note} </q>`,
    };

    createTask.association = this.task.association_label.toLowerCase();
    if (this.task.association_label.includes('Bucket')) {
      createTask.association = 'bucket';
      createTask.bucket_name = this.task.currentBucket;
    }
    this.inboxService.inboxCreateTask(createTask).then(res => {
      this.taskData = res;
      this.toastrService.show('', 'Task was created successfully!', { duration: 2000, status: 'success' });
    });
  }

  onBucketFilter() {
    this.inboxService.inboxInfoFilter.categories = this.selectedItem;
    this.checkForDisabledNoteTypes();
    this.memoriseFilter();
    this.getTaskById(this.taskId);
  }

  /**
   * This function disables note types Task Note and Task Attachments Option
   * If the selected item includes WorkflowTaskNotes or WorkflowTaskAttachments,
   * and ensures that disabled note types are removed from the selected items.
   */
  checkForDisabledNoteTypes() {
    if (this.selectedItem.length > 0 && this.allNotesTypes.length > 0) {
      const disableOptions = {
        WorkflowTaskNotes: 'Task Notes',
        WorkflowTaskAttachments: 'Task Attachments',
      };

      Object.entries(disableOptions).forEach(([workflowKey, taskKey]) => {
        const shouldDisable = this.selectedItem.includes(workflowKey);
        this.allNotesTypes.forEach((item: NoteTitle) => {
          if (item.value === taskKey) {
            item.isDisabled = shouldDisable;
            if (shouldDisable) {
              this.selectedItem = this.selectedItem.filter(i => i !== taskKey);
            }
          }
        });
      });
    } else {
      this.resetNoteTypesDisabled();
    }
  }

  /**
   * This function resets the isDisabled property of all note types to false.
   * It is called when there are no selected items in the filter.
   */
  resetNoteTypesDisabled() {
    this.allNotesTypes.forEach((item: NoteTitle) => {
      item.isDisabled = false;
    });
  }

  memoriseFilter() {
    this.inboxService.saveStorageKeyByName(InboxStorageEnum.MODAL_SORTING, this.selectedItem);
  }

  presetFilter() {
    const preselected = this.inboxService.getStorageKeyByName(InboxStorageEnum.MODAL_SORTING);
    let result: string[];
    if (preselected) {
      result = preselected;
    }
    if (preselected && preselected.length > 0) {
      this.allNotesTypes.forEach((item: NoteTitle) => {
        if (result.includes(item.value)) {
          item.isDefault = true;
          return true;
        } else {
          item.isDefault = false;
          return false;
        }
      });
      this.inboxService.inboxInfoFilter.categories = this.allNotesTypes
        .filter((item: NoteTitle) => item.isDefault)
        .map((item: NoteTitle) => item.value);
    } else {
      const taskNotes = this.allNotesTypes.find(item => item.value === 'Task Notes');
      if (taskNotes) taskNotes.isDefault = true;
      const taskLogs = this.allNotesTypes.find(item => item.value === 'Task Logs');
      if (taskLogs) taskLogs.isDefault = true;
      const taskAttachments = this.allNotesTypes.find(item => item.value === 'Task Attachments');
      if (taskAttachments) taskAttachments.isDefault = true;
      this.inboxService.inboxInfoFilter.categories = ['Task Notes', 'Task Logs', 'Task Attachments'];
    }
    this.selectedItem = this.inboxService.inboxInfoFilter.categories;
    this.checkForDisabledNoteTypes();
  }

  sendNewFile($event) {
    this.onTaskFileAttach({
      file: $event,
    });
    this.isAttachingFile = true;
  }

  onTaskFileAttach($event) {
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
    if (!this.logsList) {
      this.logsList = [
        {
          replaceId: $event.replaceId,
          type: $event.type,
          notable_id: this.taskId,
          notable_bucket: null,
          user_id: this.commonFunctions.currentUser.id,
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
          notable_id: this.taskId,
          notable_bucket: null,
          user_id: this.commonFunctions.currentUser.id,
          category: 'Attach File',
          note: 'Uploading ' + $event.file.name,
          file: $event.file,
          progress: true,
        },
        ...this.logsList,
      ];
    }
  }

  onTaskFileAttachFail() {
    this.attachFileFail = true;
    this.getTaskById(this.taskId);
  }

  onTaskFileAttachFinish() {
    this.attachFileFinish = true;
    this.getTaskById(this.taskId);
  }

  onTaskFileAttachDelete() {
    this.attachFileDelete = true;
    this.getTaskById(this.taskId);
  }

  onTaskFileAttachCancel() {
    [, ...this.logsList] = this.logsList;
    this.isAttachingFile = false;
  }

  toggleShowPassword() {
    this.searchControl.setValue('');
    this.textSearch.nativeElement.focus();
  }

  redirectToTask($event) {
    if ($event == this.taskId) {
      return;
    }
    this.taskNoteChanged = false;
    this.taskEditId = $event;
    this.taskRef = this.dialogService.open(this.editTaskRef, {
      ...this.commonFunctions.dialogConfig,
      closeOnBackdropClick: false,
      closeOnEsc: false,
    });
    this.isTaskRefOpen = true;
    this.subscriptions$.add(
      this.taskRef.onBackdropClick.subscribe(event => {
        this.commonFunctions.openChangesModal(this.taskNoteChanged, this.taskRef);
      }),
    );
    this.subscriptions$.add(
      this.taskRef.onClose.subscribe(() => {
        this.taskEditId = null;
        this.resetModalRefs();
      }),
    );
  }

  resetModalRefs() {
    this.isTaskRefOpen = false;
  }

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.taskNoteChanged) {
      event.preventDefault();
      event.returnValue =
        'You made changes that are not yet saved. Either go back, or discard the changes and proceed.';
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKeyPress(event: KeyboardEvent) {
    if (this.isTaskRefOpen) {
      this.commonFunctions.openChangesModal(this.taskNoteChanged, this.taskRef);
      return;
    }
  }

  onFormClose(ref) {
    ref.close();
  }

  onEditNote($event) {
    this.editingNote = $event;
    if (this.editingNote.message.trim() === '') {
      this.dialogService.open(this.confirmSaveNote, this.commonFunctions.dialogConfig);
    } else {
      this.onSaveEditNote();
    }
  }

  private updateLogsList(noteId: string | number) {
    this.logsList = this.logsList.filter(log => log.id !== noteId);
  }

  onSaveEditNote($event?, ref?) {
    if (this.editingNote.message.trim() !== '') {
      if (this.editingNote.type && this.editingNote.type === 'bucket') {
        this.noteService.editBucketNote(this.editingNote.noteId, this.editingNote.message).then(res => {
          this.logsList.find(log => log.id === this.editingNote.noteId).message = this.editingNote.message;
          this.logsList.find(log => log.id === this.editingNote.noteId).note = this.editingNote.message;
          this.logsList.find(log => log.id === this.editingNote.noteId).isUpdate = true;
          this.commonFunctions.showSuccessToasterMessage(res.message);
          this.onEditCurrentNote.emit({
            note_id: this.editingNote.noteId,
            note_message: this.editingNote.message,
          });
          ref && ref.close();
        });
      } else {
        let taskID = '';
        if (this.taskData) {
          taskID = this.taskData.task_id;
        }
        this.noteService.editNote(this.editingNote.noteId, this.editingNote.message, taskID).then(res => {
          this.taskData = null;
          this.logsList.find(log => log.id === this.editingNote.noteId).message = this.editingNote.message;
          this.logsList.find(log => log.id === this.editingNote.noteId).isUpdate = true;
          this.commonFunctions.showSuccessToasterMessage(res.message);
          this.onEditCurrentNote.emit({
            note_id: this.editingNote.noteId,
            note_message: this.editingNote.message,
          });
          ref && ref.close();
        });
      }
    } else {
      this.onDeleteNote.emit({ note_id: this.editingNote.noteId });
      if (this.editingNote.noteId) {
        if (this.editingNote.type && this.editingNote.type === 'bucket') {
          this.noteService.deleteBucketNote(this.editingNote.noteId).then(res => {
            this.commonFunctions.showSuccessToasterMessage(res.message);
            this.getTaskById(this.taskId);
            if (res?.success) {
              this.updateLogsList(this.editingNote.noteId);
            }
            ref && ref.close();
          });
        } else {
          this.noteService.deleteNote(this.editingNote.noteId).then(res => {
            this.commonFunctions.showSuccessToasterMessage(res.message);
            this.getTaskById(this.taskId);
            if (res?.success) {
              this.updateLogsList(this.editingNote.noteId);
            }
            ref && ref.close();
          });
        }
      } else {
        this.getTaskById(this.taskId);
        ref && ref.close();
      }
    }
  }

  editSubmit(value) {
    this.buttonSubmit = true;
    const returnData = {
      owner_id: value.owner_id,
      status: value.status,
      // owner: this.userList.find(i => i.id === value.owner_id),
    };
    const isToday = new Date(value.due_date).toDateString() === new Date().toDateString();
    if (this.commonFunctions.isDueDate(value.due_date) < 0 || isToday) {
      returnData['due_date'] = this.datePipe.transform(value.due_date, 'yyyy-MM-dd');
    }
    if (value.note) {
      returnData['note'] = value.note;
      returnData['note_date'] = this.commonFunctions.currentDate();
    }
    if(value.snooze) {
      returnData['snooze'] = value?.snooze;
    }
    this.inboxService.inboxEditTask(this.taskId, returnData).then(
      () => {
        this.inboxService.inboxGetTask(this.taskId, this.dialogRef).then(data => {
          const comments = data.notes.map(item => {
            item.date = this.adDetailService.getTimeForCurrentTimezone(item.created_at, 'MM/DD/YY hh:mma');
            return item;
          });
          const logs = data['logs'].map(item => {
            item.date = this.adDetailService.getTimeForCurrentTimezone(item.date, 'MM/DD/YY hh:mma');
            return item;
          });
          this.buttonSubmit = false;
          const emitData = {
            taskId: this.taskId,
            status: data.status,
            owner: data.owner,
            due_date: data.due_date,
            notes: data.notes,
          };
          if (value.note) {
            emitData['comment'] = true;
          }
          this.onEditTask.emit(emitData);
          this.form.patchValue({ note: '' });
          this.notifysave = true;
          this.applyTaskSettings(data);
        });
      },
      error => {
        this.buttonSubmit = false;
        this.toastrService.show(error.detail.join(' \n'), error.title, {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
      },
    );
  }

  openResidentDetailPage(resId) {
    this.commonFunctions.redirectToResident(resId);
  }

  copyLink($event, taskId) {
    $event.preventDefault();
    let url = '';
    url = this.router
      .createUrlTree([
        '/pages/inbox',
        {
          id: taskId,
          company_code: this.commonFunctions.currentUser.company.external_id,
        },
      ])
      .toString();
    url = `${window.location.origin}` + url;
    this.attachFileService.copyLink(url);
    this.toastrService.show('', 'Link copied to your clipboard!', {
      duration: 2000,
      status: 'success',
    });
  }

  openWorkfowPage($event, workflow, residentName, association) {
    $event.preventDefault();
    const url = this.router
      .createUrlTree([
        'pages/workflows',
        {
          workflow_id: workflow.workflow_template_id,
          workflow_name: workflow.name,
          resident: residentName,
        },
      ])
      .toString();
    window.open(url, '_blank');
  }

  getAccordionSettings() {
    const currentUserId = this.commonFunctions.currentUser.id;
    const settings = this.getSavedAccordionSettings(currentUserId);
    if (settings) {
      this.savedAccordionSettings = JSON.parse(settings);
    } else {
      this.setDefaultAccordionSettings(currentUserId);
      this.savedAccordionSettings = JSON.parse(this.getSavedAccordionSettings(currentUserId));
    }
  }
  getSavedAccordionSettings(userId: string) {
    // get accordion setting from local storage
    return StorageService.getItem(this.columnStorageName + '-' + userId);
  }
  setDefaultAccordionSettings(userId: string) {
    // save default values for accordion in localstorage
    const settings = [
      { id: 'resident-task-info', visibility: true },
      { id: 'resident-task-association', visibility: true },
      { id: 'bucket-task-info', visibility: true },
      { id: 'bucket-task-association', visibility: true },
      { id: 'balance-task-info', visibility: true },
      { id: 'balance-task-association', visibility: true },
      { id: 'payer-task-info', visibility: true },
      { id: 'payer-task-association', visibility: true },
      { id: 'payer-type-task-info', visibility: true },
      { id: 'payer-type-task-association', visibility: true },
      { id: 'facility-task-info', visibility: true },
      { id: 'facility-task-association', visibility: true },
      { id: 'employee-task-info', visibility: true },
      { id: 'employee-task-association', visibility: true },
      { id: 'company-task-info', visibility: true },
      { id: 'company-task-association', visibility: true },
    ];
    StorageService.setItem(this.columnStorageName + '-' + userId, JSON.stringify(settings));
  }

  toggleAccordionVisibility(type) {
    this.getAccordionSettings();
    const hiddenColumns: any = [];
    let colVisibility;
    let association = this.task.association_label.toLowerCase();
    if (association.includes('bucket')) {
      association = 'bucket';
    } else if (association == 'payer type' || association == 'payertype') {
      association = 'payer-type';
    }
    const taskInfoId = association + '-task-info';
    const taskAssociationId = association + '-task-association';
    let colName;
    if (type == 'info') {
      colName = taskInfoId;
      colVisibility = !this.savedAccordionSettings.filter(i => i.id === taskInfoId)[0].visibility;
    }
    if (type == 'association') {
      colName = taskAssociationId;
      colVisibility = !this.savedAccordionSettings.filter(i => i.id === taskAssociationId)[0].visibility;
    }
    hiddenColumns.push({
      id: colName,
      visibility: colVisibility,
    });
    this.saveInboxAccordionSettings(hiddenColumns, this.commonFunctions.currentUser.id);
  }

  saveInboxAccordionSettings(columns: any[], userId: string): void {
    let savedColumnSettings = this.getSavedAccordionSettings(userId);
    if (savedColumnSettings) {
      savedColumnSettings = JSON.parse(savedColumnSettings);
      columns = [...savedColumnSettings, ...columns];
      columns = [...new Map(columns.map(item => [item['id'], item])).values()];
    }
    StorageService.setItem(this.columnStorageName + '-' + userId, JSON.stringify(columns));
  }

  setAccordionProps() {
    let association = this.task.association_label.toLowerCase(); // Resident,Balance,Bucket
    if (association.includes('bucket')) {
      association = 'bucket';
    } else if (association == 'payer type' || association == 'payertype') {
      association = 'payer-type';
    }
    const taskInfoId = association + '-task-info';
    const taskAssociationId = association + '-task-association';
    this.taskInfoAccordion = this.savedAccordionSettings.filter(i => i.id === taskInfoId)[0].visibility;
    this.taskAssociationAccordion = this.savedAccordionSettings.filter(i => i.id === taskAssociationId)[0].visibility;
  }

  getAssignedToPlaceholder(taskOwner) {
    if (!taskOwner) {
      return 'Select';
    }
    const name = this.commonFunctions.getUserName(taskOwner.first_name, taskOwner.last_name);
    return taskOwner.deleted_at !== null ? `${name} (Deleted)` : name;
  }
  getPaidData(balance) {
    let paidData;
    if (balance?.association_label == 'Balance') {
      let total = 0.0;
      if (balance?.balance['total']) {
        total = balance?.balance['total'];
      }
      paidData = {
        type: 'balance',
        resident: balance?.resident,
        total: total,
        balance_deleted_at: balance?.balance_deleted_at,
      };
    } else if (balance?.association_label.toLowerCase().includes('bucket')) {
      let currentBucket = 0.0;
      if (balance?.balance[balance?.currentBucket]) {
        currentBucket = balance?.balance[balance?.currentBucket];
      }
      paidData = {
        type: 'bucket',
        balanceResident: balance?.resident,
        bucket_total: currentBucket,
        balance_deleted_at: balance?.balance_deleted_at,
      };
    }
    this.onDataLoad.emit(paidData);
  }
  onListSelect($event) {
    this.setOwner($event.id);
  }

  loadNoteDetail($event) {
    this.getTaskById(this.taskId);
  }
  formatDate(event: InputEvent) {
    const target = event.target as HTMLInputElement;
    if (!target || event.inputType === 'deleteContentBackward') return;

    const INVALID_MONTH_MSG = 'Invalid month! Please enter a month between 01 and 12.';
    const INVALID_DAY_MSG = 'Invalid day! Please enter a day between 01 and 31.';
    const INVALID_YEAR_MSG = 'Invalid year! Please enter a year that is the current year or later.';
    const PAST_DATE_MSG = 'The entered date is before today. Please enter a valid future date.';

    let input = target.value.replace(/\D/g, '');

    if (input.length > 8) {
      input = input.substring(0, 8);
    }
    if (input.length >= 2) {
      const month = input.substring(0, 2);
      const monthNum = parseInt(month, 10);
      if (monthNum < 1 || monthNum > 12) {
        this.toastrService.show('', INVALID_MONTH_MSG, { duration: 2000, status: 'danger' });
        target.value = '';
        return;
      }
    }
    if (input.length === 4) {
      const day = input.substring(2, 4);
      const dayNum = parseInt(day, 10);
      if (dayNum < 1 || dayNum > 31) {
        this.toastrService.show('', INVALID_DAY_MSG, { duration: 2000, status: 'danger' });
        target.value = '';
        return;
      }
    }
    if (input.length === 8) {
      const year = parseInt(input.substring(4, 8), 10);
      const currentYear = new Date().getFullYear();
      if (year < currentYear) {
        this.toastrService.show('', INVALID_YEAR_MSG, { duration: 2000, status: 'danger' });
        target.value = '';
        return;
      }

      const monthNum = parseInt(input.substring(0, 2), 10) - 1; // Months are 0-based in JS
      const dayNum = parseInt(input.substring(2, 4), 10);
      const enteredDate = new Date(year, monthNum, dayNum);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (enteredDate < today) {
        this.toastrService.show('', PAST_DATE_MSG, { duration: 2000, status: 'danger' });
        target.value = '';
        return;
      }
    }

    if (input.length >= 2) {
      input = input.substring(0, 2) + '/' + input.substring(2);
    }
    if (input.length >= 5) {
      input = input.substring(0, 5) + '/' + input.substring(5);
    }
    target.value = input;
  }

  copyToClipboard(value: string, moduleName: string): void {
    this.clipboard.copy(value);
    this.toastrService.show('', moduleName + ' copied to your clipboard!', { duration: 2000, status: 'success' });
  }
  openChangeStatus(): void {
    this.dialogRef = this.dialogService.open(this.changeStatusRef, {
      closeOnBackdropClick: true,
      hasScroll: false,
      context: {}
    });
  }
  onChangeStatusCancel() {
      this.dialogRef.close();
  }
  onChangeStatusConfirm($event) {
    this.dialogRef.close();
    this.form.controls['snooze'].setValue($event);
    this.editSubmit(this.form.value);
    if (this.statusList) {
      this.task.currentStatus = this.statusList.find(i => i.code === status);
    }
  }

  onRecurringChange(checked: boolean): void {
    this.isRecurringTask = checked;
    this.form.get('isRecurringTask')?.setValue(checked);
  }

}
