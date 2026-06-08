import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { SlugOptionCard } from '../../card-list/card-list.types';

@Component({
  standalone: false,
  selector: 'ngx-form-balance',
  templateUrl: './form-balance.component.html',
  styleUrls: ['./form-balance.component.scss'],
})
export class FormBalanceComponent implements OnInit {

  @Output() onNextStep = new EventEmitter<SlugOptionCard>();
  constructor() { }

  ngOnInit(): void {
  }

  nextStep() {
    this.onNextStep.emit('balance');
  }

}
