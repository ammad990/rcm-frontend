import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { SlugOptionCard } from '../../card-list/card-list.types';

@Component({
  standalone: false,
  selector: 'ngx-form-payer',
  templateUrl: './form-payer.component.html',
  styleUrls: ['./form-payer.component.scss'],
})
export class FormPayerComponent implements OnInit {


  @Output() onNextStep = new EventEmitter<SlugOptionCard>();
  constructor() { }

  ngOnInit(): void {
  }

  nextStep() {
    this.onNextStep.emit('payer');
  }

}
