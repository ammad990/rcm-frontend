import { Component, Input, OnInit } from '@angular/core';
import { CustomFilterObject } from '../../../models';

@Component({
  standalone: false,
  selector: 'ngx-search-contains',
  templateUrl: './search-contains.component.html',
  styleUrls: ['./search-contains.component.scss'],
})
export class SearchContainsComponent {
  @Input() item: CustomFilterObject;
  @Input() label: string;

  hasError(value: string) {
    if (this.item.errors) {
      return this.item.errors.find(el => el.hasOwnProperty(value));
    }
  }

  onSelectChange(value: 'contains') {
    const condition = this.hasError('condition');
    if (condition) {
      this.item.errors.splice(this.item.errors.indexOf(condition), 1);
      this.onInput();
    }
    if (value) {
      this.item.value = null;
    }
  }

  onInput() {
    const value = this.hasError('value');
    if (value) {
      this.item.errors.splice(this.item.errors.indexOf(value), 1);
    }
  }
}
