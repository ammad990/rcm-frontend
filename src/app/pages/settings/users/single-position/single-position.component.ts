import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Position } from '../../../../@core/data/roles';
import { CommonFunctionsService } from './../../../../@core/mock/common-functions.service';

@Component({
  standalone: false,
  selector: 'ngx-single-position',
  templateUrl: './single-position.component.html',
  styleUrls: ['./single-position.component.scss'],
})
export class SinglePositionComponent {
  @Output() onTriggerEdit: EventEmitter<number> = new EventEmitter<number>();
  @Output() onTriggerDelete: EventEmitter<number> = new EventEmitter<number>();
  @Input() position: any = {};
}
