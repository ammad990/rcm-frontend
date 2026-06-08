import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { SlugOptionCard } from '../../card-list/card-list.types';

@Component({
  standalone: false,
  selector: 'ngx-form-staff',
  templateUrl: './form-staff.component.html',
  styleUrls: ['./form-staff.component.scss'],
})
export class FormStaffComponent implements OnInit {
  @Output() onNextStep = new EventEmitter<SlugOptionCard>();
  constructor() {}

  ngOnInit(): void {}

  nextStep() {
    this.onNextStep.emit('employee');
  }
}
