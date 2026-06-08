import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';


@Component({
  standalone: false,
  selector: 'ngx-download-btn',
  templateUrl: './download-btn.component.html',
  styleUrls: ['./download-btn.component.scss'],
})
export class DownloadBtnComponent implements OnInit {
  @Input() btnTooltip: string;
  @Output() onDownloadReport: EventEmitter<boolean> = new EventEmitter<boolean>();
  constructor() { }

  ngOnInit(): void {
  }

}
