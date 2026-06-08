import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CARD_OPTIONS } from './card-list.data';
import { CardOption, SlugOptionCard } from './card-list.types';

@Component({
  standalone: false,
  selector: 'ngx-card-list',
  templateUrl: './card-list.component.html',
  styleUrls: ['./card-list.component.scss'],
})
export class CardListComponent implements OnInit {

  @Input() cardList: CardOption[];
  @Input() cardSelectedSlug: SlugOptionCard = 'resident';
  @Output() selectOption: EventEmitter<SlugOptionCard> = new EventEmitter();
  constructor() { }

  ngOnInit(): void {
  }

  selectOptionClick(slugOption: SlugOptionCard): void {
    this.cardSelectedSlug = slugOption;
    this.selectOption.emit(slugOption);
  }
}
