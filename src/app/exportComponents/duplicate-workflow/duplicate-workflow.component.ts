import { Component, Input, OnInit } from '@angular/core';
import { NbButtonModule, NbCardModule, NbDialogRef, NbIconModule } from '@nebular/theme';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'ngx-duplicate-workflow',
  standalone: true,
  imports: [CommonModule, NbCardModule, NbButtonModule, NbIconModule],
  templateUrl: './duplicate-workflow.component.html',
  styleUrl: './duplicate-workflow.component.scss',
})
export class DuplicateWorkflowComponent implements OnInit {
  @Input() workflowTemplateName: string;
  @Input() workflowType: string;
  modalType: string = 'confirm';
  @Input() payload: any;
  @Input() workflow: any;
  workflowObject: string;
  detailMatched: boolean =  false;

  ngOnInit() {
    if (this.workflow?.detailMatched) {
      this.detailMatched = true;
      this.modalType = 'duplicate';
    }
    this.workflowObject = this.workflowType?.toLowerCase() === 'bucket'
    ? this.payload?.bucket_name
    : this.workflowType;
  }
  constructor(
    private dialogRef: NbDialogRef<DuplicateWorkflowComponent>,
    private sanitizer: DomSanitizer,
    ) {}

  triggerWorkflow(): void {
    this.dialogRef.close('triggerWorkflow');
  }

  cancel(): void {
    this.dialogRef.close('cancel');
  }
  openLinksInNewTab(value: string): SafeHtml {
    if (!value) return this.noValues();
    value =  value.replace(/<a(?![^>]*target=)/g, '<a target="_blank"');
    const normalize = this.normalizeHtmlText(value);
    if(normalize == "" || value.trim() == "") {
      return this.noValues();
    }
     return `"${value}"`;
  }
  normalizeHtmlText(html: string): string {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    let text = doc.body.textContent || '';
    text = text.replace(/\u00A0/g, '');
    text = text.replace(/\s+/ug, '');
    return text.trim();
  }
  noValues() {
    return '"No details"';
  }
}
