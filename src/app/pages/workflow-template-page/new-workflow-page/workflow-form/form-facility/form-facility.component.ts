import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { SlugOptionCard } from '../../card-list/card-list.types';

@Component({
  standalone: false,
  selector: 'ngx-form-facility',
  templateUrl: './form-facility.component.html',
  styleUrls: ['./form-facility.component.scss'],
})
export class FormFacilityComponent implements OnInit {


  @Output() onNextStep = new EventEmitter<SlugOptionCard>();
  constructor() { }

  ngOnInit(): void {
  }

  nextStep() {
    this.onNextStep.emit('facility');
  }

}
