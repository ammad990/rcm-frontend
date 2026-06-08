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
import { ArDetails, BalanceListItem } from '../../../@core/data/ar-details';
import { UntypedFormControl } from '@angular/forms';
import { CommonFunctions } from '../../../@core/data/common';

@Component({
  standalone: false,
  selector: 'ngx-workflow-filter',
  templateUrl: './workflow-filter.component.html',
  styleUrls: ['./workflow-filter.component.scss'],
})
export class WorkflowFilterComponent implements OnInit {

  @Input() workflowList: any;
  @Input() showWorkflowFilter: boolean = false;
  @Input() selectedWorkflowItem: string;
  @Output() onChangeWorkflow: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('textSearch') textSearch: ElementRef;
   searchControl = new UntypedFormControl();
  constructor(public arDetails: ArDetails,) {
  }
  ngOnInit(): void {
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
  onSelectWorkflow(workflow) {
    this.onChangeWorkflow.emit(workflow);
  }

}
