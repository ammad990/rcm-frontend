import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ColorLabelService } from '../../../@core/mock/color-label.service';

@Component({
  standalone: false,
  selector: 'ngx-bulk-update-activity',
  templateUrl: './bulk-update-activity.component.html',
  styleUrls: ['./bulk-update-activity.component.scss'],
})
export class BulkUpdateActivityComponent {
  @Input() bucketColor: string;
  @Input() selectedColorLabel: string;
  @Input() editMode: boolean = false;
  @Input() isBulkUpdating: boolean;
  @Output() removeNote = new EventEmitter();
  @Output() removeColorLabel = new EventEmitter();
  @Output() setBulkUpdating = new EventEmitter();
  @Output() removeReadStatus = new EventEmitter();
  @Input() mentionNoteText: string;
  @Input() selectedWorkflowName: string;
  @Input() selectedWorkflowAttachedTo: string;
  @Output() removeWorkflow = new EventEmitter();
  @Input() activeTab: string;
  @Input() noteReadStatus: boolean;
  constructor(public colorLabelService: ColorLabelService) {}
}
