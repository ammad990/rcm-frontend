import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { SlugOptionCard } from '../../card-list/card-list.types';

@Component({
  standalone: false,
  selector: 'ngx-form-company',
  templateUrl: './form-company.component.html',
  styleUrls: ['./form-company.component.scss'],
})
export class FormCompanyComponent implements OnInit {

  @Output() onNextStep = new EventEmitter<SlugOptionCard>();
  constructor() { }

  ngOnInit(): void {
  }

  nextStep() {
    this.onNextStep.emit('company');
  }
}
