import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { SlugOptionCard } from '../../card-list/card-list.types';

@Component({
  standalone: false,
  selector: 'ngx-form-resident',
  templateUrl: './form-resident.component.html',
  styleUrls: ['./form-resident.component.scss'],
})
export class FormResidentComponent implements OnInit {


  @Output() onNextStep = new EventEmitter<SlugOptionCard>();
  constructor() { }

  ngOnInit(): void {
  }

  nextStep() {
    this.onNextStep.emit('resident');
  }
}
