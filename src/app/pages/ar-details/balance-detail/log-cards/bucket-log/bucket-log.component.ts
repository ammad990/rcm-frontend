import {ChangeDetectorRef, Component, Input, KeyValueDiffer, KeyValueDiffers, OnInit} from '@angular/core';
import {Log, NoteTitle} from '../../../../../@core/data/notes';
import {NoteService} from '../../../../../@core/mock/notes.setvice';
import {ArDetails, BucketLog} from '../../../../../@core/data/ar-details';

@Component({
  standalone: false,
  selector: 'ngx-bucket-log',
  templateUrl: './bucket-log.component.html',
  styleUrls: ['./bucket-log.component.scss'],
})
export class BucketLogComponent implements OnInit {
  @Input() log: BucketLog;

  id = 'Bucket logs';
  currentNote: NoteTitle;
  showCreatedBy: boolean;
  dateCreate: { ago: string, time: string };
  isBalance: boolean = false;

  constructor(public adDetailService: ArDetails, private noteService: NoteService) {
  }

  ngOnInit(): void {
    this.currentNote = this.noteService.notesStatuses.find(i => i.value === this.id);
    this.dateCreate = {
      ago: this.adDetailService.clearDate(this.log.created_at),
      time: this.adDetailService.getTimeForCurrentTimezone(this.log.created_at, ''),
    };
    if (this.log.bucket_name_current === 'total') {
      this.isBalance = true;
    }
  }

}
