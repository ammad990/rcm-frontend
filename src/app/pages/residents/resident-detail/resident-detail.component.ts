import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { PatientsStorageEnum, ResidentData, SingleResident } from '../../../@core/data/resident';
import { ArDetailsTableService } from '../../../@core/mock/ar-details-table.service';
import { ArDetails, ArDetailsRequest, SingleBucket } from '../../../@core/data/ar-details';
import { CommonFunctions } from '../../../@core/data/common';
import { LocalDataSource } from 'angular2-smart-table';
// import {InboxData} from '../../../@core/data/inbox';
import { WORKFLOW_STATUS_UPDATED, WorkflowData } from '../../../@core/data/workflow';
import { NbDialogRef, NbDialogService, NbToastrService } from '@nebular/theme';
import { Subscription } from 'rxjs';
import { UntypedFormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { NotesData } from '../../../@core/data/notes';
import { FacilityDetails } from '../../../@core/data/facilitie';
import { CreateTask, InboxData } from '../../../@core/data/inbox';
import { DatePipe } from '@angular/common';
import { ArDetailsListService } from '../../ar-details/ar-details-list/ar-details-list.service';
import { PagesTitleService } from '../../../@core/services/pages-title.service';
import { StorageService } from '../../../@core/utils/storage.service';
import { AuthService } from '../../../@core/services/auth.service';
import { ImportData } from '../../../@core/data/import';
import { StatusesData } from '../../../@core/data/statuses';
import { DragulaService } from 'ng2-dragula';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

const BAG = 'cards-bag';
@Component({
  standalone: false,
  selector: 'ngx-resident-detail',
  templateUrl: './resident-detail.component.html',
  styleUrls: ['./resident-detail.component.scss'],
})
export class ResidentDetailComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  scrollTopAr = () => {
    const table = document.getElementsByClassName('resident-balance-table')[0];
    table.getElementsByTagName('tbody')[0].scrollTop = 0;
  };
  dataNotFound: boolean;
  @Input() residentId: string;
  @Input() noteId: number;
  @Output() noteChanged = new EventEmitter<boolean>();
  notYetTriggered = WORKFLOW_STATUS_UPDATED.NOT_YET_TRIGGERED.id;
  residentInfo: SingleResident;
  arDetailData: ArDetailsRequest;
  toArDetailTable;
  public workflowDefaultStatuses = [0, 1, 2]; // Default statuses for workflows
  toArDetailSource: LocalDataSource = new LocalDataSource();
  chosenBalance;
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  logsList;
  newNote = {
    show: false,
    loading: false,
    send: false,
  };
  selectedItem: string[];
  searchControl = new UntypedFormControl();
  statusList;
  _notesLoading = true;
  attachFileFail: boolean = false;
  attachFileFinish: boolean = false;
  attachFileDelete: boolean = false;
  private residentIdParam: number | string | null = null;
  public checkPageClose: boolean = false;
  protected readonly parseInt = parseInt;
  reisdentNoteChanged: boolean = false;
  taskRef: NbDialogRef<any>;
  createTaskRef: NbDialogRef<any>;
  bucketRef: NbDialogRef<any>;
  balanceRef: NbDialogRef<any>;
  isTaskRefOpen: boolean = false;
  isBucketRefOpen: boolean = false;
  isBalanceRefOpen: boolean = false;
  isCreateTaskRefOpen: boolean = false;
  showTextEditor: boolean = true;
  collapse: boolean = true;
  showAccordion: boolean = false;
  private dragulaSubs = new Subscription();
  set notesLoading(value: boolean) {
    this._notesLoading = value;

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

  cardOrder: Array<'workflows'|'inbox'> = ['workflows', 'inbox'];
    drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.cardOrder, event.previousIndex, event.currentIndex);
  }
  get notesLoading(): boolean {
    return this._notesLoading;
  }

  facilityList;
  facilities;
  currentBucket: SingleBucket; // Bucket
  arDetailsColumnSettings;
  editingNote: { noteId: number; message: string; type?: string };
  hasDeleteNote: boolean;
  taskEditId?: number;

  @ViewChild('balanceDetailWindow1') balanceDetailWindow1: TemplateRef<any>;
  @ViewChild('arResidentTableView') arResidentTableView;
  @ViewChild('textSearch') textSearch: ElementRef;
  @ViewChild('backedDialog') backedDialog: TemplateRef<any>;
  @ViewChild('confirmSaveNote') confirmSaveNote: TemplateRef<any>;
  @ViewChild('editTask') editTaskRef: TemplateRef<any>;
  @ViewChild('createEditTaskDialogResident') createEditTaskDialogResident: TemplateRef<any>;
  @ViewChild('createEditTask') createEditTask: TemplateRef<any>;
  public createTaskFormChange: boolean = false;
  taskData;
  facilityDetails: FacilityDetails;
  importData: any;
  balanceNoteChanged: boolean = false;
  bucketNoteChanged: boolean = false;
  taskNoteChanged: boolean = false;
  cards: string[] = [];
  constructor(
    private residentService: ResidentData,
    public arDetailsTableService: ArDetailsTableService,
    private arDetailsService: ArDetails,
    public commonService: CommonFunctions,
    private toastrService: NbToastrService,
    public dialogService: NbDialogService,
    public noteService: NotesData,
    private inboxService: InboxData,
    private datePipe: DatePipe,
    public arDetailsListService: ArDetailsListService,
    private pagesTitleService: PagesTitleService,
    private activeRouter: ActivatedRoute,
    private authService: AuthService,
    public importService: ImportData,
    private statusesService: StatusesData,
    private dragula: DragulaService,
  ) {
      if (!this.dragula.find(BAG)) {
        this.dragula.createGroup(BAG, {
          moves: (el, container, handle) => {
            return !!handle?.hasAttribute('data-handle');
          },
          accepts: () => true,
          revertOnSpill: true,
          copy: false,
        });
      }
    }

  async ngOnInit(): Promise<void> {

    const cards = this.residentService.getStorageKeyByName(PatientsStorageEnum.CARD_ORDER);
    if (cards) {
      try {
        this.cards = JSON.parse(cards);
      } catch {}
    } else {
        // Fall back to default selection
        this.cards = ['activity', 'araging', 'workflows', 'tasks'];
    }
    this.dragulaSubs.add(
      this.dragula.dropModel(BAG).subscribe(({ sourceModel, targetModel }) => {
        const updated = (targetModel ?? sourceModel) as string[];
        this.cards = [...updated];
        this.residentService.saveStorageKeyByName(PatientsStorageEnum.CARD_ORDER, JSON.stringify(this.cards));
      })
    );
    this.importService.getImports().then(res => {
      this.importData = res;
    });

    this.loadActivityFilters();
    await this.checkCompanyInQueryParams();
    this.subscriptions$.add(
      this.statusesService.statusList.subscribe(res => {
        if (res) {
          this.statusList = res;
          const hasToDo = this.statusList.some(status => status.name === 'To Do');
          const hasZero = this.workflowDefaultStatuses.includes(0);
          if (hasToDo && !hasZero) {
            this.workflowDefaultStatuses.push(0); // Add 0 if 'To Do' is present and not already in the array
          } else if (!hasToDo && hasZero) {
            this.workflowDefaultStatuses = this.workflowDefaultStatuses.filter(code => code !== 0); // Remove 0 if 'To Do' is not present
          }
        }
      }),
    );
    this.residentService.residentInfoFilter.categories = this.selectedItem;
    this.subscriptions$.add(
      this.searchControl.valueChanges.pipe(distinctUntilChanged(), debounceTime(300)).subscribe((value: string) => {
        this.residentService.residentInfoFilter.search = value ? value : null;
        this.residentService.getResidentActivity(this.residentId).then(
          results => {
            results = this.convertBucketLog(results);
            this.logsList =
              results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
            this.notesLoading = false;
          },
          err => {
            this.notesLoading = false;
          },
        );
      }),
    );
    this.getResidentInfo();
    this.getResidentActivity();
  }

  ngOnDestroy() {
    this.dragulaSubs.unsubscribe();
    this.inboxService.checkedTask.next(null);
    this.subscriptions$.unsubscribe();
    ///  this.arDetailsTableService.onBucketOpen.next(null);
    // this.arDetailsTableService.onBalanceOpen.next(null);
    // this._onBalanceOpen.unsubscribe();
    //   this.arDetailsService.residentFacilities.next(null);
    //  this.arDetailsService.resetArFilters();
    //   this._onARTableSourceChange.unsubscribe();
  }

  public columnSelected: any;
  public rowSelected: any;
  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (
      this.checkPageClose &&
      (this.reisdentNoteChanged ||
        this.balanceNoteChanged ||
        this.bucketNoteChanged ||
        this.createTaskFormChange ||
        this.taskNoteChanged)
    ) {
      event.preventDefault();
      event.returnValue =
        'You made changes that are not yet saved. Either go back, or discard the changes and proceed.';
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKeyPress(event: KeyboardEvent) {
    if (this.commonService.getCustomTextLinkRef()) {
      return;
    }
    if (this.isBalanceRefOpen) {
      this.commonService.openChangesModal(this.balanceNoteChanged, this.balanceRef);
    }
    if (this.isCreateTaskRefOpen) {
      this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
    }
    if (this.isBucketRefOpen) {
      this.commonService.openChangesModal(this.bucketNoteChanged, this.bucketRef);
    }
    if (this.isTaskRefOpen) {
      this.commonService.openChangesModal(this.taskNoteChanged, this.taskRef);
    }
    const wfTriggerRef = this.commonService.getWorkflowTriggerDialogRef();
    if (wfTriggerRef) {
      wfTriggerRef.close();
    }
  }
  //   REQURIED METHODS

  onDialogClose(ref) {
    ref.close();
  }

  onCreateTaskClose(ref) {
    this.commonService.openChangesModal(this.createTaskFormChange, ref);
  }

  openCreateTaskDialog(elem: TemplateRef<any> | null = this.createEditTask) {
    if (elem === null) {
      elem = this.createEditTask;
    }
    this.createTaskFormChange = false;
    const config = { ...this.config, closeOnBackdropClick: false, closeOnEsc: false };
    this.createTaskRef = this.dialogService.open(elem, config);
    this.isCreateTaskRefOpen = true;

    this.subscriptions$.add(
      this.createTaskRef.onClose.subscribe(() => {
        this.resetRefsChanges('createTask', true);
      }),
    );

    this.subscriptions$.add(
      this.createTaskRef.onBackdropClick.subscribe(event => {
        this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
      }),
    );
  }

  addSelectedClassByRowColumn() {
    setTimeout(() => {
      if (this.rowSelected && this.columnSelected) {
        const elementSelected = document.querySelector(
          `table tr:nth-child(${this.rowSelected}) td:nth-child(${this.columnSelected})`,
        );
        elementSelected?.classList.add('selected');
        elementSelected?.parentElement?.closest('tr')?.classList.add('selected');
      }
    }, 100);
  }

  onWorkflowCreate($event) {
    this.onActivityFilter();
  }
  onBucketChangeColor($event) {
    if ($event) {
      for (const index of Object.keys(this.toArDetailTable)) {
        const row = this.toArDetailTable[index];
        for (const prop of Object.keys(row)) {
          let currentRow;
          if (row[prop] && row[prop] !== null) {
            if (row[prop]['color'] === $event.old_color) {
              const item = this.toArDetailTable.find(i => i.id === row.id);
              const existingItem = item;
              if (existingItem) {
                item[prop]['color'] = $event.color;
                item[prop]['balance_color'] = $event.color;
                item[prop]['label_date'] = $event.label_date;
                this.toArDetailSource.update(existingItem, item).then(() => {});
              }
            }
          }
        }
      }
    }
  }
  onBalanceChangeColor($event) {
    for (const index of Object.keys(this.toArDetailTable)) {
      const row = this.toArDetailTable[index];
      let currentRow;
      if (row.id === $event.balance_id) {
        currentRow = row;
        currentRow.balance_color = $event.color;
        currentRow.balance_color_label = $event.label;
        currentRow.label_date = $event.label_date;
        this.toArDetailSource
          .update(
            this.toArDetailTable.find(i => i.id === row.id),
            currentRow,
          )
          .then(() => {});
        return;
      }
    }
  }
  onBalanceUpdateColor($event) {
    if ($event) {
      this.toArDetailTable.filter(item => {
        if (item.balance_color === $event.old_color) {
          const existingItem = item;
          item.balance_color = $event.color;
          item.label_date = $event.label_date;
          this.toArDetailSource.update(existingItem, item).then(() => {});
        }
        return item;
      });
    }
  }

  loadNoteDetail($event) {
    this.getResidentActivity();
  }

  onWorkflowCreateTask() {
    this.openCreateTaskDialog(this.createEditTaskDialogResident);
  }

  balanceClose(ref) {
    this.arDetailsService
      .balanceWatched(this.chosenBalance.id)
      .then(() => {
        this.arDetailsService.getArDetails();
        this.commonService.openChangesModal(this.balanceNoteChanged, ref);
      })
      .finally(() => {
        this.addSelectedClassByRowColumn();
      });
  }

  onFormClose(ref) {
    ref.close();
  }

  onBucketNoteAdd($event) {
    this.resetRefsChanges('bucket');
    if ($event) {
      this.currentBucket = $event.currentBucket || $event;
      this.toastrService.show('', $event.res_message, { duration: 2000, status: 'success' });
      this.arDetailsService.getArDetails();
    }
  }

  onBucketNoteEdit($event) {
    this.resetRefsChanges('bucket');
  }

  saveBucketColor($event) {
    if ($event) {
      this.toastrService.show('', $event.message, { status: 'success', destroyByClick: true, duration: 3000 });
      this.arDetailsService.getArDetails();
    }
  }

  onBucketClose(ref) {
    this.arDetailsService
      .balanceBucketWatched(this.currentBucket.balance_id, this.currentBucket.bucket_name)
      .then(() => {
        this.arDetailsService.getArDetails();
        this.commonService.openChangesModal(this.bucketNoteChanged, ref);
      })
      .finally(() => {
        this.addSelectedClassByRowColumn();
      });
  }

  onTaskCreate($event, ref) {
    this.resetRefsChanges('createTask');
    ref.close();
  }

  onNewEditTaskNote($event) {
    this.resetRefsChanges('editTask');
  }

  onBalanceNoteAddEdit($event) {
    this.resetRefsChanges('balance');
  }

  onCreateTask($event) {
    const date = new Date();
    const createTask: CreateTask = {
      association: 'resident',
      resident_id: this.residentId,
      // balance_id: this.currentBucket.balance_id.toString(),
      owner_id: JSON.parse(StorageService.getItem('ARP-user')).id.toString(),
      due_date: this.datePipe.transform($event.due_date, 'yyyy-MM-dd'),
      name: this.commonService.stripTags($event.note).slice(0, 100),
      description: `This is a reminder to follow up on this Note from ${this.datePipe.transform(
        date,
        'MM/dd/yyyy',
      )}:<br><br>
        <blockquote>${$event.note} </blockquote>`,
    };
    this.inboxService.inboxCreateTask(createTask).then(res => {
      this.taskData = res;
      this.toastrService.show('', 'Task was created successfully!', { duration: 2000, status: 'success' });
    });
  }

  private async checkCompanyInQueryParams() {
    this.subscriptions$.add(
      this.activeRouter.params.subscribe(data => {
        this.residentIdParam = data.id;
        if (data?.company_code) {
          this.checkActiveCompany(data.company_code, data);
        }
      }),
    );

    this.subscriptions$.add(
      this.activeRouter.queryParams.subscribe(data => {
        if (data?.company_code) {
          this.residentIdParam = data.id;
          this.checkActiveCompany(data.company_code, data);
        } else if (data?.company_id) {
          this.checkActiveCompany(data.company_id);
        }
      }),
    );
  }

  checkActiveCompany(code, param?) {
    const companyId = this.commonService.currentUser.company.external_id;
    if (code && code != companyId) {
      const targetCompany = this.commonService.currentUser.parent_users_companies.find(el => el.external_id == code);
      if (!targetCompany) return;

      const previousUser = StorageService.getItem('ARP-user');
      this.authService.loginCompany(targetCompany.name).then(res => {
        const currentToken = JSON.parse(StorageService.getItem('auth_app_token'));
        currentToken.value = res.token;
        StorageService.removeItem('inboxSortId');
        StorageService.removeItem('inboxColumnSetting5');
        StorageService.removeItem('rWColumnSettings2');
        StorageService.setItem('ARP-user', previousUser);

        const baseRedirectUrl = `/change-company?company-token=${btoa(JSON.stringify(currentToken))}&user-token=${btoa(
          JSON.stringify(res),
        )}`;

        // Build redirect_url with or without note_id
        let redirectPath = `/pages/residents;id=${this.residentIdParam}`;
        if (param?.note_id) {
          redirectPath += `;note_id=${param.note_id}`;
        }
        if (param?.company_code) {
          redirectPath += `;company_code=${param.company_code}`;
        }
        // Final redirect with redirect_url
        window.location.replace(`${baseRedirectUrl}&redirect_url=${redirectPath}`);
      });
    }
  }

  redirectToTask($event) {
    this.taskEditId = $event;
    this.dialogService.open(this.editTaskRef, this.config);
  }

  toggleShowPassword() {
    this.searchControl.setValue('');
    this.textSearch.nativeElement.focus();
  }

  sendNewNote(note) {
    let taskID = '';
    if (this.taskData) {
      taskID = this.taskData.task_id;
    }
    this.newNote.loading = true;
    this.noteService.addResidentNote(this.residentId, note, taskID).then(res => {
      this.toastrService.show('', res, { duration: 2000, status: 'success' });
      this.taskData = null;
      this.noteChanged.emit(false);
      this.resetRefsChanges('resident');
      this.residentService.getResidentActivity(this.residentId).then(results => {
        results = this.convertBucketLog(results);
        this.logsList =
          results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
        this.newNote.loading = false;
        this.newNote.send = true;
        this.newNote.show = false;
      });
    });
  }

  onTableChange($event) {
    if ($event.table === 'workflow') {
      this.residentService.updateTaskTable.next(true);
    }
    if ($event.table === 'task') {
      this.residentService.updateWorkflowTable.next(true);
    }
  }

  pageChange($event, table: 'arDetail' | 'workflow' | 'tasks') {
    this.scrollTopAr();
    switch (true) {
      case table === 'arDetail':
        this.arDetailsService.arDetailFilters.page = $event;
        this.arDetailsService.getArDetails();
        break;
      case table === 'workflow':
        break;
      case table === 'tasks':
        break;
    }
  }
  getResidentInfo() {
    this.residentService.getResident(this.residentId).then(data => {
      this.pagesTitleService.setTitleToPageTab(`${data.first_name} ${data.last_name} · AR Proactive`);
      this.pagesTitleService.setTitleToPageTab(
        `${this.commonService.getUserName(data.first_name, data.last_name)} · AR Proactive`,
      );
      this.residentInfo = data;
      this.facilityDetails = this.residentInfo.facility;
    });
  }

  async getResidentActivity() {
    try {
      const residentActivities = await this.residentService.getResidentActivity(this.residentId);
      this.logsList = this.convertBucketLog(residentActivities).filter(
        log => !log.deleted_at || log.category === 'Workflow logs',
      );

      setTimeout(_ => {
        if (this.noteId !== undefined && this.noteId !== null) {
          window.scrollTo({
            top: 120,
            behavior: 'smooth',
          });
        }
      }, 200);
    } catch (error) {
      console.error(error);
    } finally {
      this.notesLoading = false;
    }
  }

  onEditNote($event) {
    this.editingNote = $event;
    if (this.editingNote.message === '') {
      this.dialogService.open(this.confirmSaveNote, this.commonService.dialogConfig);
    } else {
      this.onSaveEditNote();
    }
    this.noteChanged.emit(false);
    this.resetRefsChanges('resident');
  }

  private updateLogsList(noteId: string | number) {
    this.logsList = this.logsList.filter(log => log.id !== noteId);
  }

  onSaveEditNote($event?, ref?) {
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
          this.commonService.showSuccessToasterMessage(res.message);
          ref && ref.close();
        });
      }
    } else {
      if (this.editingNote.type && this.editingNote.type === 'bucket') {
        this.noteService.deleteBucketNote(this.editingNote.noteId).then(res => {
          this.residentService.getResidentActivity(this.residentId).then(results => {
            results = this.convertBucketLog(results);
            this.logsList =
              results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
            this.hasDeleteNote = true;
          });
          this.commonService.showSuccessToasterMessage(res.message);
          if (res?.success) {
            this.updateLogsList(this.editingNote.noteId);
          }
          ref && ref.close();
        });
      } else {
        this.noteService.deleteNote(this.editingNote.noteId).then(res => {
          this.residentService.getResidentActivity(this.residentId).then(results => {
            results = this.convertBucketLog(results);
            this.logsList =
              results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
            this.hasDeleteNote = true;
          });
          this.commonService.showSuccessToasterMessage(res.message);
          if (res?.success) {
            this.updateLogsList(this.editingNote.noteId);
          }
          ref && ref.close();
        });
      }
    }
  }

  private loadActivityFilters() {
    try {
      const savedFilters = this.residentService.getStorageKeyByName(PatientsStorageEnum.PATIENT_FILTER);
      if (savedFilters) {
        this.selectedItem = this.parseFilters(savedFilters);
      } else {
        this.setDefaultFilters();
      }
      this.residentService.residentInfoFilter.categories = this.selectedItem;
    } catch (error) {
      this.setDefaultFilters();
    }
  }

  private parseFilters(savedFilters: any): string[] {
    try {
      if (typeof savedFilters === 'string') {
        return JSON.parse(savedFilters);
      } else if (typeof savedFilters === 'object' && savedFilters.filters) {
        return typeof savedFilters.filters === 'string' ? JSON.parse(savedFilters.filters) : savedFilters.filters;
      } else {
        return savedFilters;
      }
    } catch (error) {
      this.setDefaultFilters();
      return [];
    }
  }

  private setDefaultFilters() {
    this.selectedItem = this.noteService.notesStatuses
      .filter(note => note && note.isShow && note.isDefault)
      .map(note => note.value);

    this.residentService.saveStorageKeyByName(PatientsStorageEnum.PATIENT_FILTER, this.selectedItem);
  }

  resetRefsChanges(type: string, closeRef?: boolean) {
    this.checkPageClose = false;
    if (closeRef) {
      this.resetModalRefs(type);
    }
  }

  resetModalRefs(type: string) {
    switch (type) {
      case 'createTask':
        this.isCreateTaskRefOpen = false;
        break;
      case 'taskEdit':
        this.isTaskRefOpen = false;
        break;
      case 'balance':
        this.isBalanceRefOpen = false;
        break;
      case 'bucket':
        this.isBucketRefOpen = false;
        break;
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
    if (!this.logsList) {
      this.logsList = [
        {
          replaceId: $event.replaceId,
          type: $event.type,
          notable_id: $event.balanceId,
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
          notable_id: $event.balanceId,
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
    this.notesLoading = false;
  }

  onBucketFileAttachFinish() {
    this.attachFileFinish = true;
    this.onActivityFilter();
    this.notesLoading = false;
  }

  onBucketFileAttachDelete() {
    this.attachFileDelete = true;
    this.onActivityFilter();
    this.notesLoading = false;
  }

  onBucketFileAttachCancel() {
    [, ...this.logsList] = this.logsList;
  }

  onActivityFilter() {
    this.residentService.saveStorageKeyByName(PatientsStorageEnum.PATIENT_FILTER, this.selectedItem);
    this.residentService.residentInfoFilter.categories = this.selectedItem;
    this.residentService.getResidentActivity(this.residentId).then(results => {
      results = this.convertBucketLog(results);
      this.logsList = results.length > 0 && results.filter(log => !log.deleted_at || log.category === 'Workflow logs');
    });
  }

  convertBucketLog(results): any[] {
    results.forEach(log => {
      log['payer_desc'] = log['payer_desc'];

      if (log.category === 'Bucket Notes') {
        log['bucket_balance'] = log.balance_total;
        log['bucket_name_current'] = log.bucket_name;
        log['note'] = log.message;
        log['user'] = { id: log.user_id, first_name: log.created_by };
      }
      if (log.category === 'Attach File') {
        log['bucket_balance'] = log.balance_total;
        log['bucket_name_current'] = log.bucket_name;
        log['user'] = { id: log.user_id, first_name: log.created_by };
      }
    });

    return results;
  }
  toggle() {
    this.showAccordion = !this.showAccordion;
  }
}
