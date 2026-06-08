import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { OwnerRulesI, TemplateInfoParams } from '../../../../../@core/data/workflow-template';
import { UserPosition } from '../../../../../@core/data/users';

@Component({
  standalone: false,
  selector: 'ngx-select-owner-position',
  templateUrl: './select-position.component.html',
  styleUrls: ['./select-position.component.scss'],
})
export class SelectPositionComponent implements OnInit {

  @Input() positions: UserPosition[] = [];
  @Input() selectedRule: TemplateInfoParams;
  @Output() save = new EventEmitter();
  selectedPositionModel;
  constructor() { }

  ngOnInit(): void {
    this.selectedPositionModel = (this.selectedRule && this.selectedRule.owner_type === 'position')
                                 ? Number(this.selectedRule.owner_id) : undefined;
  }

  savePositionRule() {
      const selectedPosition = this.positions.find(position => position.id === this.selectedPositionModel);
      if (selectedPosition) {
        this.save.emit({
          owner_id: this.selectedPositionModel,
          owner_type: 'position',
          name: selectedPosition?.name,
          current_rule: selectedPosition?.name,
          new_rule: selectedPosition?.name,
          rule: this.generatePositionRule(selectedPosition),
        });
      }
  }

  generatePositionRule(position: UserPosition) {
    return {
      'if': [
        {
          'rule': 'AND',
          'then': {
            'positions': [
              position.name,
            ],
          },
          'conditions': [],
        },
      ],
    };
  }

}
