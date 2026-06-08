import { Component, Input, OnInit } from '@angular/core';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { NoteTitle } from '../../../../../@core/data/notes';
import { NoteService } from '../../../../../@core/mock/notes.setvice';
import * as moment from 'moment';
import { DatePipe } from '@angular/common';
import { ImportData } from '../../../../../@core/data/import';
import { CommonFunctions } from '../../../../../@core/data/common';
@Component({
  standalone: false,
  selector: 'ngx-card-workflow',
  templateUrl: './card-workflow.component.html',
  styleUrls: ['./card-workflow.component.scss'],
})
export class CardWorkflowComponent implements OnInit {
  @Input() log: {
    workflow_id: number;
    workflow_name: string;
    workflow_description: string;
    resident_id: number;
    detail: string;
    user_id: number;
    type: string;
    category: string;
    created_by: string;
    deleted_at?: string;
    date?: string;
    created_at?: string;
  };
  id = 'Workflow logs';
  currentNote: NoteTitle;
  showCreatedBy: boolean;
  dateCreate: { ago: string; time: string };
  showDate;
  constructor(
    public adDetailService: ArDetails,
    private noteService: NoteService,
    private datePipe: DatePipe,
    private importService: ImportData,
    private commonFunctions: CommonFunctions,
  ) {}

  ngOnInit(): void {
    this.currentNote = this.noteService.notesStatuses.find(i => i.value === this.id);
    this.showCreatedBy = this.log.created_by && this.log.created_by.toLowerCase() !== 'null';
    this.dateCreate = {
      ago: this.adDetailService.clearDate(this.log.created_at as string),
      time: this.adDetailService.getTimeForCurrentTimezone(this.log.created_at as string, ''),
    };
  }

  convertDate(dateAgo?: number) {
    const colorShiftedAt = this.importService.arImportedAtValue['color_shifted_at'];
    const exportedAt = this.importService.arImportedAtValue['exported_at'];
    if (dateAgo) {
      return moment(colorShiftedAt ? colorShiftedAt : exportedAt, 'MM/DD/YY h:mma')
        .subtract(dateAgo, 'month')
        .toString();
    } else {
      return moment(colorShiftedAt ? colorShiftedAt : exportedAt, 'MM/DD/YY h:mma').toString();
    }
  }

  getPeriod(log) {
    const period = log.bucket_period;
    const type = log.log_type;
    if (type == 'Bucket') {
      this.showDate = this.convertDate(period / 30);
      return this.datePipe.transform(this.showDate, 'MMM ’yy') || '';
    }
  }
}
