import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { SlugOptionCard } from '../../card-list/card-list.types';

@Component({
  standalone: false,
  selector: 'ngx-form-payer-type',
  templateUrl: './form-payer-type.component.html',
  styleUrls: ['./form-payer-type.component.scss'],
})
export class FormPayerTypeComponent implements OnInit {


  @Output() onNextStep = new EventEmitter<SlugOptionCard>();
  constructor() { }

  ngOnInit(): void {
  }

  nextStep() {
    this.onNextStep.emit('bucket');
  }
}
