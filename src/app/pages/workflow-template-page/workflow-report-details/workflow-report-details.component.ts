import {Component, EventEmitter, Input, OnInit, Output, ViewChild, TemplateRef, Inject} from '@angular/core';
import {
  DevelopmentRulesI,
  ReportsItem,
  WorkflowRuleRequest,
  WorkflowTemplateI,
} from '../../../@core/data/workflow-template';
import { FormControl, UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { TemplateHelperService } from './../template-helper.service';
import { Subscription } from 'rxjs';
import { NbDateService, NbToastrService } from '@nebular/theme';
import { APP_CONFIG, AppConfig } from '../../../app-config.module';
import * as moment from 'moment-timezone';
import { DatePipe } from '@angular/common';
@Component({
  standalone: false,
  selector: 'ngx-workflow-report-details',
  templateUrl: './workflow-report-details.component.html',
  styleUrls: ['./workflow-report-details.component.scss'],
})
export class WorkflowReportDetailsComponent implements OnInit {
  @Input() workflowData: WorkflowTemplateI;
  @Output() onDetailSelect: EventEmitter<any> = new EventEmitter<any>();
  @Input() triggerType: string;
  private buttonClickSubscription: Subscription;
  reportsList: ReportsItem[];
  dynamicForm: UntypedFormGroup;
  options: any[] = [];
  selectedOptions: Set<string> = new Set();
  formValues = [];
  columnsMap = new Map<number, { id: number, title: string, type: string, value: string }>();
  constructor(
    private fb: UntypedFormBuilder,
    private templateService: TemplateHelperService,
    public dateService: NbDateService<Date>,
    @Inject(APP_CONFIG) public config: AppConfig,
    private datePipe: DatePipe,
    ) {
    this.dynamicForm = this.fb.group({
      fields: this.fb.array([]),
    });
  }

  ngOnInit(): void {
    if (this.workflowData) {
      if (!this.triggerType) {
        this.options = [
          { id: 'todays_date', title: 'Todays Date', value: 'Todays Date' , type: 'date' },
          { id: 'last_day_of_month', title: 'Last day of the current month', value: 'Last Day', type: 'date' },
        ];
        this.options.forEach(column => {
        this.columnsMap.set(column.id, column);
        });
      } else {
        if (this.templateService.workflowSelectedReports
          && this.templateService.workflowSelectedReports.length > 0) {
          this.options = this.templateService.workflowSelectedReports[0].columns;
          this.columnsMap = this.templateService.workflowSelectedColumns;
        }
      }
    }
    if (this.workflowData && this.workflowData.workflowSettings) {
      const details = JSON.parse(this.workflowData.workflowSettings.details || '[]');
      this.initializeForm(details);
    }
  }

  get fields() {
    return this.dynamicForm.get('fields') as UntypedFormArray;
  }

  createField(
    selectValue: any | null = null,
    inputValue: any | null = null,
    inputType: any | null = null,
    fieldCSV: any | null = '',
    fieldTitle: any | null = '',
    ): UntypedFormGroup {
    return this.fb.group({
      inputField: [inputValue, Validators.required],
      selectField: [selectValue, Validators.required],
      inputType: [inputType],
      fieldCSV: [fieldCSV],
      fieldTitle: [fieldTitle],
    });
  }
  addField(): void {
    const availableOptions = this.getFilteredOptions(-1);
    const defaultOption = availableOptions.length > 0 ? availableOptions[0] : null;
    if (defaultOption) {
      this.selectedOptions.add(defaultOption.id);
      this.fields.push(
        this.createField(defaultOption.id,
        '', defaultOption.type,
        defaultOption.value,
        defaultOption.title,
        ));
    }
    this.validateFields();
  }

  removeField(index: number) {
    const removedValue = this.fields.at(index).get('selectField')?.value;
    if (removedValue) {
      this.selectedOptions.delete(removedValue);
    }
    this.fields.removeAt(index);
    this.validateFields();
  }

  onSelectChange(event: any, index: number): void {
    const selectedValue = event;
    const oldValue = this.fields.at(index).get('selectField')?.value;
    if (oldValue) {
      this.selectedOptions.delete(oldValue);
    }
    const defaultColumn = this.columnsMap.get(selectedValue);
    const inputType = defaultColumn ? defaultColumn.type : 'text';
    const fieldCSV = defaultColumn ? defaultColumn.value : '';
    const fieldTitle = defaultColumn ? defaultColumn.title : '';
    this.fields.at(index).get('inputType')?.setValue(inputType);
    this.fields.at(index).get('fieldCSV')?.setValue(fieldCSV);
    this.fields.at(index).get('fieldTitle')?.setValue(fieldTitle);
    this.fields.at(index).get('inputField')?.reset();
    this.selectedOptions.add(selectedValue);
    this.validateFields();
  }

  getFilteredOptions(index: number): any[] {
    const selectedValues = this.fields.value.map((dropdown: any) => dropdown.selectField);
    return this.options.filter(option => !selectedValues.includes(option.id)
      || option.id === this.fields.at(index)?.get('selectField')?.value);
  }

  getAllFieldValues(): any {
    this.formValues = [];
    const error = [];
    this.fields.controls.forEach(field => {
      const fieldValue = {
        inputField: field.get('inputField')?.value,
        selectField: field.get('selectField')?.value,
        inputType: field.get('inputType')?.value,
        fieldCSV: field.get('fieldCSV')?.value,
        fieldTitle: field.get('fieldTitle')?.value,
      };
      if (!fieldValue.inputField) {
        error.push(fieldValue.inputField);
      }
      this.formValues.push(fieldValue);
    });
    if (error.length > 0) {
      return null;
    }
    return this.formValues;
  }

  validateFields() {
    const fields = this.getAllFieldValues();
    if (fields) {
      this.onDetailSelect.emit({ type: 'detail', data: fields, disabled: false });
    } else {
      this.onDetailSelect.emit({ type: 'detail', data: fields, disabled: true });
    }
  }
  initializeForm(previousValues: any[]): void {
    if (previousValues.length > 0) {
      previousValues.forEach(value => {
        if (value.inputType === 'date') {
          value.inputField = new Date(value.inputField);
        }
        const selectedColumn = this.columnsMap.get(value.selectField);
        if (selectedColumn) {
          this.selectedOptions.add(value.selectField);
          const fieldType = selectedColumn.type;
          const fieldCSV = selectedColumn.value;
          const fieldTitle = selectedColumn.title;
          this.fields.push(
            this.createField(
              selectedColumn.id,
              value.inputField,
              selectedColumn.type,
              fieldCSV,
              fieldTitle,
              ));
        }
      });
      this.validateFields();
    }
  }
  getDefaultDate(type: string) {
    const today = moment().format('MM/DD/YYYY');
    const endOfMonth = moment().endOf('month').format('MM/DD/YYYY');
    return type === 'first_day' ? moment(today).toDate() : moment(endOfMonth).toDate();
  }
  getDateValue(date: any) {
    return this.datePipe.transform(date, 'MM/dd/yyyy');
  }
}
