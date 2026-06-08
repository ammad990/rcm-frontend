import {Component, EventEmitter, Input, OnInit, Output, ViewChild, TemplateRef, Inject, ChangeDetectorRef} from '@angular/core';
import * as moment from 'moment-timezone';
import { DatePipe } from '@angular/common';
import * as uuid from 'uuid';
import {CustomFilterObject} from '../filter-menu/models';
import {CustomFilterService} from '../filter-menu/custom-filter/custom-filter.service';
import { APP_CONFIG, AppConfig } from '../../app-config.module';
import { NbDateService, NbToastrService } from '@nebular/theme';
import { TemplateHelperService } from '../../pages/workflow-template-page/template-helper.service';
@Component({
  standalone: false,
  selector: 'ngx-group-items',
  templateUrl: './group-items.component.html',
  styleUrls: ['./group-items.component.scss'],
})
export class GroupItemsComponent implements OnInit {
  @Input() item: CustomFilterObject;
  @Input() columnMapInitialized: boolean;
  public columns: any[] = [];
  constructor(
    private customFilterService: CustomFilterService,
    public dateService: NbDateService<Date>,
    @Inject(APP_CONFIG) public config: AppConfig,
    private datePipe: DatePipe,
    private templateService: TemplateHelperService,
    private cdr: ChangeDetectorRef,
    ) {
  }
  ngOnInit(): void {
    if (this.templateService.workflowSelectedReports
      && this.templateService.workflowSelectedReports.length > 0) {
    const workflowSelectedReports = this.templateService.workflowSelectedReports[0].columns;
    this.columns = JSON.parse(JSON.stringify(workflowSelectedReports));
    if (this.item && this.item.items && this.item.items.length > 0) {
    this.item.items.forEach(item => {
        if (item.mapping == 'date') {
          item.value =  new Date(item.value);
        }
      });
    }
  }
  setTimeout(() => this.checkValidations(this.item), 100);
  }
  addGroup() {
    const id = uuid.v4();
    this.item.items.push({
      id: id, condition: 'and', type: 'group', items: [], errors: [],
    });
    if (this.item && this.item.errors.length > 0) {
      this.item.errors = [];
    }
    this.checkValidations(this.item);
  }

  addItem() {
    const id = uuid.v4();
    this.item.items.push({
      id: id, condition: null, type: 'filter', column: '', value: '', mapping: 'text',
      'rule_code': this.generateRuleCode(),
    });
    if (this.item.errors?.length > 0) {
      this.item.errors = [];
    }
    this.checkValidations(this.item);
  }

  deleteItem(item: CustomFilterObject) {
    this.customFilterService.customFilterDelete.next(item);
    this.checkValidations(item);
  }

  onSelectChoice($event: any) {
    this.item.value = $event;
  }
  onConditionSelectChange($event: any) {
    this.item.condition = $event;
    if (this.item.condition === 'between') {
      this.item.value = [ 0, 0 ];
    }
    this.checkValidations(this.item);
  }

  onColumnSelectChange($event: any) {

    this.item.value = null;
    this.item.condition = null;
    this.cdr.detectChanges();
    this.item.errors = [];
    const selectedColumn = this.templateService.workflowSelectedColumns.get($event);
    if (selectedColumn) {
      this.item.mapping = selectedColumn.type;
      this.item.csv = selectedColumn.value;
      this.item.table = selectedColumn.table ? selectedColumn.table : '';
      this.item.condition = null;
      this.item.value = null;
      this.checkValidations(this.item);
    }
  }
  checkValidations(item) {
    this.customFilterService.customFilterUpdate.next(item);
  }
  public hasError(key: string) {
    if (this.item.errors) {
      return this.item.errors.find(el => el.hasOwnProperty(key));
    }
  }
  public generateRuleCode() {
    return Math.floor(10000 + Math.random() * 90000);
  }
}
