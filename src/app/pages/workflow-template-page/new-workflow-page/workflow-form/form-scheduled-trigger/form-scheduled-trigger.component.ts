import { Component, OnChanges, OnInit, Input, Output, EventEmitter} from '@angular/core';
import { FlexibleDay, Month, Schedule, TypeMonthDay, WeekDay } from './form-scheduled-trigger.type';
import { Router } from '@angular/router';
import { UntypedFormControl, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import {TemplateHelperService} from '../../../template-helper.service';
import {WorkflowOptions} from './../../card-list/card-list.types';
@Component({
  standalone: false,
  selector: 'ngx-form-scheduled-trigger',
  templateUrl: './form-scheduled-trigger.component.html',
  styleUrls: ['./form-scheduled-trigger.component.scss'],
})
export class FormScheduledTriggerComponent implements OnInit {
  @Input() workflow_builder: number;
  @Output() onChangeSettings = new EventEmitter<any>();
  public scheduledTypeSelected: Schedule = 'daily';
  public typeMonthDays: TypeMonthDay = 'flexible';
  public flexibleDaysValue: FlexibleDay = 'first';

  public monthSelected: Month = 'january';
  public dayMonthSelected: string = '1';
  public scheduledTimeSelected: string = '08:00 AM';
  public scheduledWeekDaySelected: UntypedFormControl = new UntypedFormControl(['monday']);
  public specificDays: UntypedFormControl = new UntypedFormControl(['1']);
  public oldValueWeekly: string[] = ['monday'];
  public oldSpecificDays: string[] = ['1'];
  workflowOptions: WorkflowOptions;

  constructor(private router: Router, public templateService: TemplateHelperService) {}

  ngOnInit(): void {
    this.workflowOptions = this.templateService.getWorkflowTemplateParams();
    if (this.workflowOptions.settings) {
      this.loadSelectedSettings();
    }
  }

  nextStep() {
    this.saveSchduledSettings();
  }
  onSelectionChangeWeekly(event: any) {
    if (this.scheduledWeekDaySelected.value.length === 0) {
      this.scheduledWeekDaySelected.patchValue([...this.oldValueWeekly]);
      return;
    }

    this.oldValueWeekly = [...this.scheduledWeekDaySelected.value];
    this.getScheduleTime();
  }

  onSelectionSpecificDays(event: any) {
    if (this.specificDays.value.length === 0) {
      this.specificDays.patchValue([...this.oldSpecificDays]);
      return;
    }

    this.oldSpecificDays = [...this.specificDays.value];
    this.getScheduleTime();
  }
  onSelectionFrequency(event: any) {
      this.scheduledTypeSelected = event;
      this.getScheduleTime();
  }
  onSelectionTime(event: any) {
      this.scheduledTimeSelected = event;
      this.getScheduleTime();
  }
  onSelectionFlexibleDays($event) {
    this.flexibleDaysValue = $event;
    this.getScheduleTime();
  }
  onSelectionMonth(event: Month) {
    this.monthSelected = event;
    this.getScheduleTime();
  }
  onSelectionDayMonth(event: string) {
    this.dayMonthSelected = event;
    this.getScheduleTime();
  }
  saveSchduledSettings() {
    const settings  = this.getScheduleTime();
    this.templateService.setWorkflowTemplateParams({'settings': JSON.stringify(settings)});
    this.templateService.saveWorkflowSettings();
  }
  getScheduleTime() {
    const settings = {};
    if (this.scheduledTypeSelected == 'daily') {
          settings['type'] = this.scheduledTypeSelected;
          settings['time'] = this.scheduledTimeSelected;
    } else if (this.scheduledTypeSelected == 'weekly') {
          settings['type'] = this.scheduledTypeSelected;
          settings['time'] = this.scheduledTimeSelected;
          settings['days'] = this.scheduledWeekDaySelected.value;
    } else if (this.scheduledTypeSelected == 'monthly') {
          settings['type'] = this.scheduledTypeSelected;
          settings['time'] = this.scheduledTimeSelected;
      if (this.typeMonthDays === 'flexible') {
        settings['days'] = this.flexibleDaysValue;
      } else {
        settings['days'] = this.specificDays.value;
      }
    } else if (this.scheduledTypeSelected == 'annually') {
          settings['type'] = this.scheduledTypeSelected;
          settings['time'] = this.scheduledTimeSelected;
          settings['month'] = this.monthSelected;
          settings['days'] = this.dayMonthSelected;
    }
    this.onChangeSettings.emit(settings);
    return settings;
  }
  loadSelectedSettings() {
    const schedule = JSON.parse(this.workflowOptions.settings);
    switch (schedule.type) {
    case 'daily':
      this.scheduledTypeSelected = schedule.type;
      this.scheduledTimeSelected = schedule.time;
      break;
    case 'monthly':
      this.scheduledTypeSelected = schedule.type;
      if (schedule.days instanceof Array) {
        this.typeMonthDays = 'specific';
        this.specificDays = new UntypedFormControl(schedule.days);
      } else {
        this.typeMonthDays = 'flexible';
        this.flexibleDaysValue = schedule.days;
      }
      this.scheduledTimeSelected = schedule.time;
      break;
    case 'weekly':
      this.scheduledTypeSelected = schedule.type;
      this.scheduledWeekDaySelected = new UntypedFormControl(schedule.days);
      this.scheduledTimeSelected = schedule.time;
      break;
    case 'annually':
      this.scheduledTypeSelected = schedule.type;
      this.monthSelected = schedule.month;
      this.dayMonthSelected = schedule.days;
      this.scheduledTimeSelected = schedule.time;
      break;
    }
    this.getScheduleTime();
  }
}
