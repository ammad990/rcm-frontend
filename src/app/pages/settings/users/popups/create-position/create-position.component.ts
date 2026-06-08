import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-create-position-dialog',
  templateUrl: './create-position.component.html',
  styleUrls: ['./create-position.component.scss'],
})
export class CreatePositionComponent implements OnInit {
  @Input() companyPositionData: any = {};
  @Input() existingPositions: string[] = [];
  @Output() onSave: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCancel: EventEmitter<boolean> = new EventEmitter<boolean>();
  companyPositionModel: any = {};
  onePerFacility: string | null = null;

  ngOnInit(): void {
    this.companyPositionModel = { ...(this.companyPositionData ?? {}) };
    if (this.companyPositionModel.one_per_facility === undefined) {
      this.onePerFacility = null;
    } else {
      this.onePerFacility = '' + this.companyPositionModel.one_per_facility;
    }
  }

  get isDisabled() {
    return !this.companyPositionModel.name || this.onePerFacility === null || this.companyPositionAlreadyExist;
  }

  get companyPositionAlreadyExist() {
    return this.existingPositions.includes(this.companyPositionModel?.name?.toLowerCase());
  }

  onSaveCompanyPosition() {
    this.companyPositionModel.one_per_facility = this.onePerFacility;
    this.onSave.emit(this.companyPositionModel);
  }
}
