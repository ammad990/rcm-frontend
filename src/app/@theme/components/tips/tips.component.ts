import { Component, OnInit } from '@angular/core';
import {TipsData} from '../../../@core/data/tips';

@Component({
  standalone: false,
  selector: 'ngx-tips',
  templateUrl: './tips.component.html',
  styleUrls: ['./tips.component.scss'],
})
export class TipsComponent implements OnInit {

  constructor(private tipService: TipsData) { }
  tipOfDay;
  ngOnInit(): void {
    this.tipOfDay = this.tipService.getTip();
  }

}
