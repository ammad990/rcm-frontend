import { Component, OnInit, Input, Renderer2, ElementRef, ViewChild, TemplateRef, OnDestroy } from '@angular/core';
import { TemplateHelperService } from '../template-helper.service';
import { WorkflowTemplateData, WorkflowTemplateI } from '../../../@core/data/workflow-template';
import { Router, ActivatedRoute } from '@angular/router';
import {NbToastrService} from '@nebular/theme';
import {CommonFunctions} from '../../../@core/data/common';
import {NbDialogService} from '@nebular/theme';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-test-trigger',
  templateUrl: './test-trigger.component.html',
  styleUrls: ['./test-trigger.component.scss'],
})
export class TestTriggerComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  workflowItem: WorkflowTemplateI;
  reportsLoaded: boolean = false;
  header: string[];
  csvHeader: string[] = [];
  rows: any = [];
  attached_to: string;
  reportName: string;
  templateId: number;
  reportId: number = 0;
  reportAttempt: number = 0;
  rules: any;
  error: string;
  found: boolean = true;
  loading: boolean = true;
  selectedRow: any = [];
  isRuleChange: boolean = false;
  dialogRef;
  @ViewChild('saveWorkflowPopup') saveWorkflowPopup: TemplateRef<any>;
  @ViewChild('discardWorkflowPopup') discardWorkflowPopup: TemplateRef<any>;
  constructor(
    private workflowTemplate: WorkflowTemplateData,
    public templateService: TemplateHelperService,
    private renderer: Renderer2,
    private router: Router,
    private route: ActivatedRoute,
    private toastrService: NbToastrService,
    private dialogService: NbDialogService,
    public commonFunctions: CommonFunctions,
    ) {}

  ngOnInit(): void {
    this.subscriptions$.add(
      this.route.params.subscribe(params => {
        if (params['id']) {
          this.templateId = params['id'];
          this.workflowTemplate.templatesFilters['id'] = params['id'];
        }
      }),
    );
    this.reportId = parseInt(this.route.snapshot.paramMap.get('reportId'), 10);
    this.templateService.workflowList = null;
    this.workflowTemplate.workflowListState.next(null);
    this.templateService.getWorkflowReportsList();
    this.templateService.getWorkflowList().then(res => {
      this.workflowItem = res.length > 0 ? res[0] : null;
      this.initializeSettings();
      this.loadDefaultRules();
    });
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  onSelectRules($event) {
    this.rules = $event.data;
    this.matchRulesChange();
  }
  loadData() {
    let params = {
      report_id: this.reportId,
      template_id: this.templateId,
      rules: this.rules
    }
    this.found = true;
    this.loading = true;
    this.resetMatchedRules();
    this.templateService.getTestRulesData(params).then(
        res => {
          this.loading = false;
          let data = res['data'];
          if(data && data.length > 0) {
            this.header = data[0]['header'];
            this.rows = data.slice(1);
            if(this.rows && this.rows.length >0) {
              this.createExcelHeaders(this.header.length);
            }else {
              this.found = false;
            }
          }else {
            this.loading = false;
            this.error = data?.original?.error;
            this.toastrService.show('', this.error, { duration: 2000, status: 'danger' });
          }
        },
        error => {},
      );
  }
  loadDefaultRules() {
    this.reportAttempt++;
    setTimeout(() => {
      if (this.templateService.workflowReportsList != undefined) {
        this.reportsLoaded = true;
        const reportCode = this.workflowItem?.workflowSettings?.report_code ?
        parseInt(this.workflowItem?.workflowSettings?.report_code, 10) : 0;
        this.templateService.setWorkflowBuilderColumns(reportCode);
      } else {
        if (this.reportAttempt < 3) {
          this.loadDefaultRules();
        }
      }
   }, 100);
  }
  getExcelColumnLabel(n: number): string {
    let label = '';
    while (n > 0) {
      n -= 1;
      label = String.fromCharCode((n % 26) + 65) + label;
      n = Math.floor(n / 26);
    }
    return label;
  }

  createExcelHeaders(columns: number): void {
    this.csvHeader = [];
    for (let i = 1; i <= columns; i++) {
      this.csvHeader.push(this.getExcelColumnLabel(i));
    }
  }
  initializeSettings() {
    this.attached_to = this.workflowItem?.attached_to;
    this.reportName = this.workflowItem?.report?.name;
    this.rules = JSON.parse(this.workflowItem?.workflowSettings.rules);
    this.validateRules();
  }
  close() {
    this.router.navigate(['/pages/workflows-templates']);
  }
  rowSelect(row, index) {
    this.selectedRow = row;
    this.rules[0].items.forEach(ruleSet => {
      if(ruleSet && ruleSet.items) {
        ruleSet.items.forEach(item => {
          this.processMatchRules(item);
      });
      } else {
        this.processMatchRules(ruleSet);
      }
    });
  }
  processMatchRules(item) {
    const rule = this.selectedRow.rules.find(r => r.rule_code === item.rule_code);
    const matched = rule.matched;
    if (!matched) {
      this.applyCssClassOnMatch(item.rule_code, 'not-matched');
    } else {
      this.applyCssClassOnMatch(item.rule_code, 'matched');
    }
  }
  applyCssClassOnMatch(matchId: string, color: string) {
    const filters = this.getFilterList();
    filters.forEach(filter => {
      const id = filter.id;
      if (id.includes(matchId)) {
        this.removeClass(filter.classList, 'matched');
        this.removeClass(filter.classList, 'not-matched');
        filter.classList.add(color);
      }
    });
  }
  getFilterList() {
    return document.querySelectorAll('.filter-list');
  }
  removeClass(selector: any, className: string) {
    selector.remove(className);
  }
  resetMatchedRules() {
    const filters = this.getFilterList();
    filters.forEach(filter => {
        this.removeClass(filter.classList, 'matched');
        this.removeClass(filter.classList, 'not-matched');
    });
  }
  updateRules(active: number) {
    let params = {
      retriggerId: this.workflowItem.development_rule_ids?.[0] ?? null,
      details: JSON.parse(this.workflowItem?.workflowSettings?.details) ?? [],
      rules:  this.rules ?? [],
      active: active >0 ? 1 : this.workflowItem?.state
    }
    this.onClose();
    this.workflowTemplate.workflowBuilderRules(this.templateId, params).then(
    res => {
      this.toastrService.show('', res.message, { duration: 2000, status: 'success' });
      this.workflowItem = res.workflow_template;
      this.redirectTemplatePage();
      this.matchRulesChange();
    }, error => {
    });
  }
  validateRules() {
    if(this.rules && this.rules[0].items?.length == 0
      && (this.reportId ==0 && this.attached_to !=='Facility')){
      this.found = false;
      this.loading = false;
    } else {
      this.loadData();
    }
  }
  confirmSaveWorkflow() {
    this.dialogRef = this.dialogService.open(this.saveWorkflowPopup, this.commonFunctions.dialogConfig);
          return;
  }
  onDiscard() {
    this.dialogRef = this.dialogService.open(this.discardWorkflowPopup, this.commonFunctions.dialogConfig);
    return;
  }
  onClose(){
    if(this.dialogRef) {
      this.dialogRef.close();
    }
  }
  matchRulesChange() {
    this.isRuleChange = JSON.stringify(this.rules) != this.workflowItem?.workflowSettings.rules;
  }
  redirectTemplatePage() {
    this.router.navigate(['/pages/workflows-templates']);
  }
}
