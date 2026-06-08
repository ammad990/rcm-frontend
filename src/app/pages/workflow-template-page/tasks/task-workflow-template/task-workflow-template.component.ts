import { Component, ElementRef, EventEmitter,
 Input, OnDestroy, OnInit, Output,
ViewChild,
Renderer2 } from '@angular/core';
import { OwnerRulesI, TasksTemplate, DueDateItems } from '../../../../@core/data/workflow-template';
import { UntypedFormControl, Validators } from '@angular/forms';
import { UserItem, UserPosition } from '../../../../@core/data/users';
import { ImageTextAreaComponent } from '../../../../exportComponents/image-text-area/image-text-area.component';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-task-workflow-template',
  templateUrl: './task-workflow-template.component.html',
  styleUrls: ['./task-workflow-template.component.scss'],
})
export class TaskWorkflowTemplateComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() task: TasksTemplate;
  @Input() index: number;
  @Input() ownerRulesList: OwnerRulesI[];
  @Input() users: UserItem[];
  @Input() positions: UserPosition[];
  @Input() cantEdit: boolean;
  @Input() taskCount;
  @Output() onTaskEdit: EventEmitter<TasksTemplate> = new EventEmitter<TasksTemplate>();
  @Output() onTaskEditCancel: EventEmitter<any> = new EventEmitter<any>();
  @Output() onTaskDeleteOpen: EventEmitter<TasksTemplate> = new EventEmitter<TasksTemplate>();
  @Output() onTaskEditRulesOpen: EventEmitter<number | boolean> = new EventEmitter<number | boolean>();
  @Output() onTriggerOwner = new EventEmitter();

  @ViewChild('singleTaskName') singleTaskName: ElementRef;
  @ViewChild('singleTaskDescription') singleTaskDescription: ImageTextAreaComponent;
  @ViewChild('singleTaskDueDate') singleTaskDueDate: ElementRef;
  nameEditShow: boolean;
  taskNameModel: UntypedFormControl = new UntypedFormControl('', [Validators.minLength(1), Validators.required]);
  nameStatusLabel: string;
  descriptionEditShow: boolean;
  descriptionModel: string;
  dueDateEditShow: boolean;
  dueDateModel: number;
  dueDateTypeModel: string;
  oldTask;
  taskCounts: TasksTemplate[];
  dueDateItems: DueDateItems;
  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    ) {}

  ngOnInit(): void {
    this.oldTask = { ...this.task };
    this.subscriptions$.add(
      this.taskNameModel.valueChanges.subscribe(i => {
        if (!i || i.length < 1) {
          this.nameStatusLabel = 'danger';
        } else {
          if (this.task.name !== i) {
            this.nameStatusLabel = 'success';
          } else {
            this.nameStatusLabel = 'basic';
          }
        }
      }),
    );
    if (this.task && this.task.description) {
      this.task.description = JSON.parse(JSON.stringify(this.task.description));
    }
    if (!this.task.id) {
      this.nameEditShow = true;
      this.taskNameModel.setValue(this.task.name ? this.task.name : null);
      this.descriptionEditShow = !!this.task.description;
      this.descriptionModel = this.task.description ? this.task.description : '';
      this.dueDateEditShow = !!this.task.due_date;
      this.dueDateModel = this.task.due_date ? this.task.due_date : null;
      this.dueDateTypeModel = this.task.due_date_type ? this.task.due_date_type : null;
    }
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  editDescription() {
    this.descriptionModel = this.task.description && JSON.parse(JSON.stringify(this.task.description));
    this.descriptionEditShow = true;
    setTimeout(() => {
      this.autogrow(this.singleTaskDescription.imageNoteDiv.nativeElement);
      this.singleTaskDescription.imageNoteDiv.nativeElement.focus();
    }, 0);
  }

  onEditDescriptionConfirm(withSave = false) {
      this.task.description = this.descriptionModel;
      this.updateDescriptionLink();
      this.onTaskEdit.emit(this.task);
      if (withSave) {
        this.oldTask = { ...this.task };
      }
      this.descriptionEditShow = false;
  }

  updateDescriptionLink() {
    const tempContainer = document.createElement('div');
    tempContainer.innerHTML = this.task.description;
    const links = tempContainer.querySelectorAll('a');
    if (links) {
    links.forEach((link: HTMLAnchorElement) => {
      if (!link.classList.contains('custom-link')) {
        const linkText = link.textContent.trim();
        this.renderer.setAttribute(link, 'href', linkText);
        this.task.description = tempContainer.innerHTML;
      }
    });
    }
  }
  removeHTML(HTMLText: string) {
    return HTMLText?.replace(/<[^>]*>/g, '');
  }
  onDescriptionCancel() {
    this.task.description = this.oldTask.description;
  }
  editDueDate() {
    this.dueDateModel = JSON.parse(JSON.stringify(this.task.due_date));
    this.dueDateTypeModel = JSON.parse(JSON.stringify(this.task.due_date_type));
    this.dueDateEditShow = true;
  }

  onEditDueDateConfirm(withSave = false) {
    if(this.dueDateItems == undefined) {
      return;
    }
    if (this.dueDateItems?.due_date !== null) {
      this.task.due_date = this.dueDateItems?.due_date;
      this.task.due_date_type = this.dueDateItems?.due_date_type;
      this.onTaskEdit.emit(this.task);
      if (withSave) {
        this.oldTask = { ...this.task };
      }
    }
    this.dueDateEditShow = false;
  }
  onDueDateCancel() {
    this.task.due_date = this.oldTask.due_date;
    this.task.due_date_type = this.oldTask.due_date_type;
    this.onTaskEditCancel.emit(true);
  }
  onEditTaskName() {
    this.taskNameModel.setValue(JSON.parse(JSON.stringify(this.task.name)));
    this.nameEditShow = true;
    setTimeout(() => {
      this.autogrow(this.singleTaskName.nativeElement);
      this.singleTaskName.nativeElement.focus();
    }, 0);
  }
  onCancelEditName() {
    this.task.name = this.oldTask.name;
  }
  onEditNameConfirm() {
    if (this.task.name !== this.taskNameModel.value && this.taskNameModel.valid) {
      this.task.name = this.taskNameModel.value;
      this.oldTask = { ...this.task };
      this.onTaskEdit.emit(this.task);
    }
    this.nameEditShow = false;
  }

  onRuleEdit($event) {
    this.task.owner_rule = $event;
    this.onTaskEdit.emit(this.task);
  }

  autogrow(element) {
    const textArea = element;
    textArea.style.overflow = 'hidden';
    textArea.style.height = 'auto';
    textArea.style.height = textArea.scrollHeight + 'px';
  }
  onEditRuleOpen(task) {
    if (task && task.owner_rule && task.owner_rule.id) {
      this.onTaskEditRulesOpen.emit(task.owner_rule.id);
    } else {
      this.onTaskEditRulesOpen.emit(true);
    }
  }

  onTriggerOwnerOpen($event) {
    this.onTriggerOwner.emit({ owner_rule: $event, task: this.task });
  }
  onTaskRulesUpdated($event) {
    this.onTaskEdit.emit($event);
  }
  onChangeDueDateItems($event) {
    this.dueDateItems  = $event;
  }
}
