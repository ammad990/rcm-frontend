import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ChoiceFilterElement } from '../../../../column-filter/models';
import { CustomFilterObject } from '../../../models';

@Component({
  standalone: false,
  selector: 'ngx-choice-select',
  templateUrl: './choice-select.component.html',
  styleUrls: ['./choice-select.component.scss'],
})
export class ChoiceSelectComponent implements OnInit {
  @Input() label: string = 'Select';
  @Input() choiceElements: ChoiceFilterElement[] = [];
  @Input() item: CustomFilterObject;
  @Output() onChoice: EventEmitter<any> = new EventEmitter<any>();
  @Input() selectedChoices: string[] = [];
  isOpen: boolean = false;
  public localLabel: string;

  constructor() {}

  ngOnInit(): void {
    this.setSelectedLabel();
  }

  toggleChoiceSelect() {
    this.choiceElements.forEach(el => {
      el.isChecked = false;
    });
    this.isOpen = !this.isOpen;
  }

  onBackDropClick() {
    this.isOpen = false;
  }

  onChoiceChecked($event) {
    this.selectedChoices = $event;
  }

  onOk() {
    this.onChoice.next(this.selectedChoices);
    this.isOpen = false;
    this.setSelectedLabel();
    if (this.selectedChoices.length > 0) {
      const errorValue = this.hasError('value');
      if (errorValue) {
        this.item.errors.splice(this.item.errors.indexOf(errorValue), 1);
      }
    }
  }

  private setSelectedLabel() {
    if (this.selectedChoices != null && this.selectedChoices.length === 1) {
      if (typeof this.selectedChoices[0] === 'number' && this.item.column == 'payer_id') {
        this.localLabel = `${this.choiceElements.find(el => el.id[0] == this.selectedChoices[0])?.toShow || ''}`;
      } else {
        this.localLabel = `${this.choiceElements.find(el => el.id == this.selectedChoices[0])?.toShow || ''}`;
      }
    } else if (this.selectedChoices != null && this.selectedChoices.length > 1) {
      this.localLabel = `${this.selectedChoices.length} Selected`;
    } else {
      this.localLabel = this.label;
    }
  }

  hasError(value: string) {
    if (this.item.errors) {
      return this.item.errors.find(el => el.hasOwnProperty(value));
    }
  }
}
