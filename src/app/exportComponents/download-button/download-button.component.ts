import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-download-button',
  templateUrl: './download-button.component.html',
})
export class DownloadButtonComponent implements OnInit {
  @Input() downloadLoading: boolean = false;
  @Input() directDownload: boolean = false;
  @Input() disableBtn: boolean = false;
  @Input() disablePopover: boolean = false;
  @Output() reportDownload: EventEmitter<'xlsx' | 'csv'> = new EventEmitter<'xlsx' | 'csv'>();
  constructor() {}

  ngOnInit(): void {}
}
