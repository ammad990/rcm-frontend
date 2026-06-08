import {Component, Input, OnInit} from '@angular/core';
import {CustomFilterObject} from '../../../models';
import {ColorObject} from '../../../../color-label/model';
import {ColorLabelService} from '../../../../../@core/mock/color-label.service';

@Component({
  standalone: false,
  selector: 'ngx-filter-item-amount-select',
  templateUrl: './amount-select.component.html',
  styleUrls: ['./amount-select.component.scss'],
})
export class AmountSelectComponent implements OnInit {
  @Input() item: CustomFilterObject;
  @Input() colorList: Array<ColorObject> = [];
  @Input() workflows: Array<{ id: number, name: string, attached_to: string }> = [];

  public valueFrom: string;
  public valueTo: string;
  public workflowNameMap: Map<number, string> = new Map();

  constructor(public colorLabelService: ColorLabelService) {
  }

  ngOnInit(): void {
    this.workflows.forEach((workflow) => {
      if (workflow.attached_to === 'Bucket') {
        this.workflowNameMap.set(workflow.id, workflow.name);
      }
    });
  }

  onChange() {
    if (this.item.condition === 'between') {
      this.item.value = [0, 0];
    } else {
      this.item.value = '';
    }

    const conditionError = this.hasError('condition');
    if (conditionError) {
      this.item.errors.splice(this.item.errors.indexOf(conditionError), 1);
      this.onInput();
    }
  }

  hasError(value: string) {
    if (this.item.errors) {
      return this.item.errors.find(el => el.hasOwnProperty(value));
    }
  }

  onInput() {
    const valueError = this.hasError('value');
    if (valueError) {
      this.item.errors.splice(this.item.errors.indexOf(valueError), 1);
    }
  }

  onChangeColorLabel($event: ColorObject) {
    this.item.value = $event.hex_color;
  }

  getColorLabel(value: string | string[] | number[]): ColorObject {
    return this.colorList.find(el => el.hex_color === value);
  }

  getWorkflowName(id: number): string {
    return this.workflowNameMap.get(id) || 'N/A';
  }
}
