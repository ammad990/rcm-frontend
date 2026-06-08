import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CardOption, SlugOptionCard } from '../card-list.types';

@Component({
  standalone: false,
  selector: 'ngx-card-option',
  templateUrl: './card-option.component.html',
  styleUrls: ['./card-option.component.scss'],
})
export class CardOptionComponent implements OnInit {

  @Input() option: CardOption;
  @Input() selectedOption: SlugOptionCard;
  @Output() selectOption: EventEmitter<SlugOptionCard> = new EventEmitter();

  constructor() { }

  ngOnInit(): void {
  }

  selectOptionEvent(option: CardOption) {
    this.selectOption.emit(option.slug);
  }

  get viewChild() {
    return this.option.children?.find((child) =>
      child.slug === this.selectedOption ||
      this.selectedOption === this.option.slug);
  }
}
