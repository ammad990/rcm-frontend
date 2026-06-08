import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  OnDestroy,
  ViewChild,
  TemplateRef,
  Inject,
} from '@angular/core';
import {
  DevelopmentRulesI,
  ReportsItem,
  WorkflowRuleRequest,
  WorkflowTemplateI,
} from '../../../@core/data/workflow-template';
import * as moment from 'moment-timezone';
import { DatePipe } from '@angular/common';
import * as uuid from 'uuid';
import { Subscription } from 'rxjs';
import { CustomFilterObject } from '../../../exportComponents/filter-menu/models';
import { CustomFilterService } from '../../../exportComponents/filter-menu/custom-filter/custom-filter.service';
import { TemplateHelperService } from './../template-helper.service';
import { CommonFunctions } from '../../../@core/data/common';
@Component({
  standalone: false,
  selector: 'ngx-workflow-builder-rules',
  templateUrl: './workflow-builder-rules.component.html',
  styleUrls: ['./workflow-builder-rules.component.scss'],
})
export class WorkflowBuilderRulesComponent implements OnInit, OnDestroy {
  @Input() workflowData: WorkflowTemplateI;
  @Input() triggerType: string;
  @Input() type: string;
  private deleteFilterObserver: Subscription;
  private updateFilterObserver: Subscription;
  @Output() onRulesSelect: EventEmitter<any> = new EventEmitter<any>();
  reportCode: number;
  reportName: string;
  public filters: CustomFilterObject[] = [
    {
      id: 0,
      type: 'group',
      condition: 'and',
      items: [],
    },
  ];
  constructor(
    private customFilterService: CustomFilterService,
    public commonFunctions: CommonFunctions,
    private templateService: TemplateHelperService,
  ) {}

  ngOnInit(): void {
    this.deleteFilterObserver = this.customFilterService.customFilterDelete.subscribe(data => {
      if (data.id === 0) {
        this.filters = [
          {
            id: 0,
            type: 'group',
            condition: 'and',
            items: [],
          },
        ];
      } else {
        this.removeItemFromNestedArray(this.filters, data.id);
      }
    });
    this.updateFilterObserver = this.customFilterService.customFilterUpdate.subscribe(data => {
      const valid = this.validateRecursiveArray(this.filters);
      this.onRulesSelect.emit({ type: 'rules', data: this.filters, disabled: !valid });
    });
    if (this.triggerType == 'activity-emr-software') {
      this.reportName = this.workflowData.report ? this.workflowData.report.name : null;
    }
    if (this.workflowData && this.workflowData.workflowSettings?.rules) {
      this.filters = JSON.parse(this.workflowData.workflowSettings?.rules);
    }
  }
  private removeItemFromNestedArray(arr, targetValue) {
    if (arr) {
      for (let i = arr.length - 1; i >= 0; i--) {
        if (arr[i].id == targetValue) {
          arr.splice(i, 1);
          break;
        }
        this.removeItemFromNestedArray(arr[i].items, targetValue);
      }
    }
  }
  ngOnDestroy(): void {
    this.deleteFilterObserver.unsubscribe();
    this.updateFilterObserver.unsubscribe();
  }
  private validateRecursiveArray(items: CustomFilterObject[]) {
    let isValid = true;
    for (const item of items) {
      if (item.type === 'group') {
        if (item.items.length === 0 && this.workflowData.attached_to !== 'Facility') {
          item.errors = ['Group cannot be empty'];
          isValid = false;
        } else {
          item.errors = [];
          isValid = true;
        }
        const isGroupValid = this.validateRecursiveArray(item.items);
        if (!isGroupValid) {
          isValid = false;
        }
      } else if (item.type === 'filter') {
        let errors = [];
        if (item.column.length <= 0) {
          errors.push({ column: 'Please select a column to filter on' });
        }
        if (item.value === null || item.value.length <= 0) {
          errors.push({ value: 'Please select which value(s) to filter for' });
        }
        if (item.condition === null || item.condition.length <= 0) {
          errors.push({ condition: 'Please select the condition to apply to this column' });
        }

        if (item.condition === 'between' && [...item.value].some(el => typeof el !== 'number')) {
          errors.push({ value: 'Please select which value(s) to filter for' });
        }

        if (
          item.column.length > 0 &&
          item.value != null &&
          item.value.length > 0 &&
          item.condition != null &&
          item.condition.length > 0 &&
          item.condition === 'between' &&
          [...item.value].every(el => typeof el === 'number')
        ) {
          errors = [];
        }
        item.errors = errors;
        if (errors.length > 0) isValid = false;
      }
    }
    return isValid;
  }
}
