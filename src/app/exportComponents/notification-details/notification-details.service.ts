import { EventEmitter } from '@angular/core';

export class NotificationDetailsService {
  public mentionedClicked$: EventEmitter<any>;

  constructor() {
    this.mentionedClicked$ = new EventEmitter();
  }

  public onClickMention(data: any): void {
    this.mentionedClicked$.emit(data);
  }
}
