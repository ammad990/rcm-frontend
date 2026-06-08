import {Component, ElementRef, Input, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {CustomFilterObject, WorkflowItem} from '../../../../models';
import {NbPopoverDirective} from '@nebular/theme';
import {UntypedFormControl} from '@angular/forms';
import {debounceTime} from 'rxjs/operators';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-custom-filter-workflow',
  templateUrl: './workflow-filter.component.html',
  styleUrls: ['./workflow-filter.component.scss'],
})
export class WorkflowFilterComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() item: CustomFilterObject;
  @Input() workflows: Array<WorkflowItem> = [];
  @Input() workflowType: string;

  @ViewChild(NbPopoverDirective) popover: NbPopoverDirective;
  @ViewChild('textSearch') textSearch: ElementRef;


  public workflowNameMap: Map<number, string> = new Map();
  public filterWorkflows: Array<WorkflowItem> = [];
  public searchControl = new UntypedFormControl();

  constructor() {
  }

  ngOnInit(): void {
    this.workflows.forEach((workflow) => {
      if ((this.workflowType === 'Bucket' && workflow.attached_to === 'Bucket')
        || (this.workflowType === 'Balance' && workflow.attached_to === 'Balance')) {
        this.workflowNameMap.set(workflow.id, workflow.name);
        this.filterWorkflows.push(workflow);
      }
    });

    this.subscriptions$.add(
      this.searchControl.valueChanges.pipe(debounceTime(300)).subscribe(data => {
        this.filterWorkflows = this.workflows.filter(item => {
          return item.name.toLowerCase().includes(data.toLowerCase()) && item.attached_to === this.workflowType;
        });
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  public getWorkflowName(id: number): string {
    return this.workflowNameMap.get(id) || 'Select Workflow';
  }

  public onWorkflowSelect() {
    this.popover.hide();
  }

  public beforeOpenPopOver() {
    setTimeout(() => {
      this.searchControl.setValue('');
      this.textSearch.nativeElement.focus();
    }, 0);
  }
}
