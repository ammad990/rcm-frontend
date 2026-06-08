import {Component, OnInit} from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-tooltip',
  templateUrl: './tooltip.component.html',
  styleUrls: ['./tooltip.component.scss'],
})
export class TooltipComponent implements OnInit {
  tooltip: string = '';
  tooltipColor: 'default' | 'warning' = 'default';
  tooltipPosition: 'top' | 'bottom' | 'left' = 'top';
  left: number = 0;
  top: number = 0;
  visible: boolean = false;

  constructor() {
  }

  ngOnInit(): void {
  }

}
