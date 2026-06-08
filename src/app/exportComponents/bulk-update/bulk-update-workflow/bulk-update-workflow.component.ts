import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnInit,
  Output,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { WorkflowData } from '../../../@core/data/workflow';
import { NbPopoverDirective } from '@nebular/theme';
import { CommonFunctions } from '../../../@core/data/common';
import { WorkflowTextAreaComponent } from '../../workflow-text-area/workflow-text-area.component';
@Component({
  standalone: false,
  selector: 'ngx-bulk-update-workflow',
  templateUrl: './bulk-update-workflow.component.html',
  styleUrls: ['./bulk-update-workflow.component.scss'],
})
export class BulkUpdateWorkflowComponent implements OnInit, OnChanges {
  @Output() getSelectedWorkflowData = new EventEmitter();
  @ViewChild('textSearch') textSearch: ElementRef;
  @ViewChildren(NbPopoverDirective) popovers: QueryList<NbPopoverDirective>;
  notePlaceholder: string =
    'Give some extra detail about this Workflow. For Example you can write the DOS date or' +
    ' Payer details. (This detail will appear on the Workflows and Task Inbox page)';
  searchControl = new UntypedFormControl();
  workflowList = [];
  iconPosition: string = 'down';
  selectedItem: string = '';
  description: string = '';
  attachedTo: string = '';
  @Input() existingWorkflowName: string;
  @Input() existingWfAttachTo: string;
  @Input() existingWfDetail: string;
  @ViewChild('workflowTextArea') workflowTextArea: WorkflowTextAreaComponent;
  constructor(
    public workflowService: WorkflowData,
    public commonFunctions: CommonFunctions,
  ) {}

  ngOnInit() {
    this.workflowService.getWorkflowNames(false, 0).then(data => {
      const wfAssociatedWith = ['Bucket', 'Balance'];
      this.workflowList = data.filter(item => wfAssociatedWith.includes(item.attached_to));
    });
  }

  ngOnChanges() {
    if (this.existingWorkflowName) {
      this.selectedItem = this.existingWorkflowName;
      this.attachedTo = this.existingWfAttachTo;
      this.description = this.existingWfDetail;
      setTimeout(() => {
        this.onSelectWorkflow(this.selectedItem, this.attachedTo);
      }, 100);
    } else {
      this.selectedItem = '';
      this.description = '';
      this.attachedTo = '';
    }
  }

  onDetailChange(event: Event) {
    const target = event.target as HTMLTextAreaElement;
    if (target && target.innerHTML) {
      this.description = target.innerHTML;
      this.getSelectedWorkflowData.emit({
        selectedWorkflow: this.selectedItem,
        attachedTo: this.attachedTo,
        workflowDetail: this.description,
      });
    }
  }

  beforeOpenPopOver() {
    setTimeout(() => {
      this.searchControl.setValue('');
      this.textSearch?.nativeElement.focus();
      this.iconPosition = 'up';
    }, 0);
    const curRow: HTMLElement | null = document.querySelector('.workflow-list-button');
    if (curRow !== null) {
      if (curRow.classList.contains('selectedWfLabel')) {
        curRow.classList.remove('selectedWfLabel');
      }
    }
  }

  onSelectWorkflow(name, attachedTo) {
    this.selectedItem = name;
    this.attachedTo = attachedTo;
    const curRow: HTMLElement | null = document.querySelector('.workflow-list-button');
    if (curRow !== null) {
      curRow.classList.add('selectedWfLabel');
    }
    if (this.popovers) {
      this.popovers.find(popover => popover._popoverClass === 'select-workflow-popover')?.hide();
    }
    if (this.selectedItem != '') {
      this.getSelectedWorkflowData.emit({
        selectedWorkflow: this.selectedItem,
        attachedTo: this.attachedTo,
        workflowDetail: this.description,
      });
    }
  }

  highlightSearch(text: string, searchText: string): string {
    if (!searchText || !text) {
      return text;
    }
    const pattern = searchText.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&');
    const regex = new RegExp(pattern, 'gi');
    return text.replace(regex, match => `<span class="search-highlight">${match}</span>`);
  }
  filterWorkflows(workflowNames) {
    return this.searchControl.value
      ? workflowNames.filter(workflow => workflow.name.toLowerCase().includes(this.searchControl.value.toLowerCase()))
      : workflowNames;
  }

  @HostListener('document:click')
  public handleClick(): void {
    const popoverWf = this.popovers.find(popover => popover._popoverClass === 'select-workflow-popover');
    setTimeout(() => {
      if (popoverWf?.isShown) {
        this.iconPosition = 'up';
      } else {
        this.iconPosition = 'down';
      }
    }, 50);
  }
}
