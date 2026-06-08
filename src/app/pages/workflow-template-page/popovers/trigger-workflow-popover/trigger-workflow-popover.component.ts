import { Component, OnInit, Input } from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-trigger-workflow-popover',
  templateUrl: './trigger-workflow-popover.component.html',
  styleUrls: ['./trigger-workflow-popover.component.scss'],
})
export class TriggerWorkflowPopoverComponent implements OnInit {
  @Input() type: string = 'workflow';
  constructor() {}

  ngOnInit(): void {}
}
