import {Component, EventEmitter, Input, OnDestroy, OnInit, Output} from '@angular/core';
import {OwnerRulesI, WorkflowTemplateData} from '../../../../@core/data/workflow-template';
import {UntypedFormControl, UntypedFormGroup, Validators} from '@angular/forms';
import {TemplateHelperService} from '../../template-helper.service';
import {Subscription} from 'rxjs';
import {NbToastrService} from '@nebular/theme';
import {CommonFunctions} from '../../../../@core/data/common';

@Component({
  standalone: false,
  selector: 'ngx-edit-dialog-workflow',
  templateUrl: './edit-dialog-workflow.component.html',
  styleUrls: ['./edit-dialog-workflow.component.scss'],
})
export class EditDialogWorkflowComponent implements OnInit, OnDestroy {
  @Input() checkedRule: number;
  @Input() cantEdit: boolean;
  @Output() onClose: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onAddRule: EventEmitter<boolean> = new EventEmitter<boolean>();
  rulesList: OwnerRulesI[];
  selectedRules: OwnerRulesI;
  triggerForm;
  onFormChange: Subscription;
  ruleNameEdit: boolean;
  isChange: boolean;
  loading: boolean;
  currentRule;
  reportList;
  constructor(
    private workflowTemplate: WorkflowTemplateData,
    public templateService: TemplateHelperService,
    private toastrService: NbToastrService,
    private commonFunctions: CommonFunctions,
  ) { }

  ngOnInit(): void {
    this.loading = true;
    this.triggerForm = new UntypedFormGroup({
      name: new UntypedFormControl('', Validators.required),
      new_rule: new UntypedFormControl(null),
      report_id: new UntypedFormControl(null),
    });
     this.workflowTemplate.getOwnerRules().then(res => {
      this.rulesList = this.commonFunctions.sortObjectArray(res, 'name')
                      .filter((rule: OwnerRulesI) => !rule.owner_type
                              || !['position', 'user'].includes(rule.owner_type));

               if (this.checkedRule && this.rulesList.some(i => i.id === this.checkedRule)) {
        this.onSelectItem(this.rulesList.find(i => i.id === this.checkedRule));
      }
      this.loading = false;
    });
    this.onFormChange = this.triggerForm.valueChanges.subscribe( val => {
      if (this.selectedRules) {
        this.isChange = true;
      }
    });
    this.reportList = this.templateService.reportsList.map( (i) => {
      i['label'] =  i.site ? `${i.site} - ${i.name}` : i.name;
      return i;
    }).sort((a, b) => {
      if (a['label'] > b['label']) { return 1; }
      if (a['label'] < b['label']) { return -1; }
      return 0;
    });
  }
  ngOnDestroy() {
    this.onFormChange.unsubscribe();
  }

  addNewOwnerRule() {
    this.onSelectItem({awaiting_implementation: { name: '', new_rule: ''}});
    this.ruleNameEdit = true;
  }

  onSelectItem(item) {
    if (item.current_rule) {
      this.currentRule = item.current_rule.replace(/<br\s*\/?>/gi, '\n');
    }
    this.ruleNameEdit = false;
    if (item.awaiting_implementation) {
      const textReplace = item.awaiting_implementation.new_rule
        ? item.awaiting_implementation.new_rule.replace(/<br\s*\/?>/gi, '\n') : null;
      this.triggerForm.patchValue({
        name: item.awaiting_implementation.name,
        new_rule: textReplace,
        report_id: item.awaiting_implementation.report_id ? item.awaiting_implementation.report_id : 0,
      });
    } else {
      this.triggerForm.patchValue({
        name: item.name,
        new_rule: null,
        report_id: item.report && !Array.isArray(item.report) ? item.report.id : 0,
      });
    }
    this.selectedRules = {...item};
  }
  onSaveOwnerRules() {
    if (this.selectedRules) {
      this.loading = true;
      const sendData = {
        name: this.triggerForm.value.name,
      };
      if (this.triggerForm.value.new_rule) {
        sendData['new_rule'] = this.triggerForm.value.new_rule;
      }
      if (this.triggerForm.value.report_id !== 0) {
        sendData['report_id'] = this.triggerForm.value.report_id;
      }
      if (this.selectedRules.id) {
        this.workflowTemplate.updateOwnerRule(this.selectedRules.id, sendData).then( res => {

          this.rulesList.forEach(i => {
            if (i.id === res.task_owner_rule.id) {
              i.awaiting_implementation = res.task_owner_rule.awaiting_implementation ;
            }
          });
          this.onAddRule.emit(res.task_owner_rule);
          this.selectedRules = res.task_owner_rule;
          this.toastrService.show(res.asmessage, 'Owner rule successfully submitted for updating!',
            { duration: 3000, status: 'success'});
          this.loading = false;
        }, error => this.loading = false);
      } else {
        this.workflowTemplate.createOwnerRule(sendData).then( res => {
          this.onAddRule.emit(res.task_owner_rule);
          this.toastrService.show( '', res.message,
            { duration: 3000, status: 'success'});
          this.rulesList.push(res.task_owner_rule);
          this.selectedRules = res.task_owner_rule;
          this.loading = false;
        }, error => this.loading = false);
      }
    }
  }
  onEditName() {
    this.ruleNameEdit = true;
  }
  onChangeName() {
    if (this.selectedRules.awaiting_implementation) {
      if (this.selectedRules.awaiting_implementation.name !== this.triggerForm.value.name) {
        this.selectedRules.awaiting_implementation.name = this.triggerForm.value.name;
      } else {
        this.triggerForm.patchValue({name: this.selectedRules.awaiting_implementation.name});
      }
    } else {
      this.selectedRules.name = this.triggerForm.value.name;
    }

    this.ruleNameEdit = false;
  }
  onNameCancel() {
    this.triggerForm.patchValue({name: this.selectedRules.name});
    this.ruleNameEdit = false;
  }
  placeHolderText($event: any) {
    if ($event?.length) {
      document.getElementById('placeholder-text').style.display = 'none';
    } else {
      document.getElementById('placeholder-text').style.display = 'block';
    }
  }
  activateTextarea() {
    document.getElementById('textareaId').focus();
  }
}
