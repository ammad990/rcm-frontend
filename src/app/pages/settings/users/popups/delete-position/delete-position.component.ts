import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UserPosition } from '../../../../../@core/data/users';

@Component({
  standalone: false,
  selector: 'ngx-delete-position-dialog',
  templateUrl: './delete-position.component.html',
  styleUrls: ['./delete-position.component.scss'],
})
export class DeletePositionComponent implements OnInit {

  hasUserAssigned = false;
  @Input() companyPositionData: UserPosition;
  @Output() onDelete: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCancel: EventEmitter<boolean> = new EventEmitter<boolean>();
  constructor() { }

  ngOnInit(): void {
    this.companyPositionData.facilities.forEach(positionFacility => {
       if (positionFacility.users.length) {
         this.hasUserAssigned = true;
         return;
       }
    });
  }

}
