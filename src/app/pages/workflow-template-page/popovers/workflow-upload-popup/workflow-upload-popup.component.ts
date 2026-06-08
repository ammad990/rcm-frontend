import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { AttachFileService } from '../../../../@core/mock/attach-file.service';
import { WorkflowTemplateI, TestWorkflowReports } from '../../../../@core/data/workflow-template';
import { TemplateHelperService } from '../../template-helper.service';
import { NbToastrService } from '@nebular/theme';
import { CommonFunctions } from '../../../../@core/data/common';
@Component({
  standalone: false,
  selector: 'ngx-workflow-upload-popup',
  templateUrl: './workflow-upload-popup.component.html',
  styleUrls: ['./workflow-upload-popup.component.scss'],
})
export class WorkflowUploadPopupComponent implements OnInit {
  @Input() workflowItem: WorkflowTemplateI;
  @Output() onClose: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onTestTrigger: EventEmitter<number> = new EventEmitter<number>();
  uploadDefault: number = 0;
  uploading: boolean = false;
  filename: string;
  uploadProgress: number = 0;
  testFileId: number = 0;
  selectedReportId: number = 0;
  responseMessage: string = null;
  reports: TestWorkflowReports;
  constructor(
    private attachFileService: AttachFileService,
    private toastrService: NbToastrService,
    public commonFunctions: CommonFunctions,
    private templateService: TemplateHelperService,
  ) {}

  ngOnInit(): void {
    this.getTestWorkflowFiles();
  }

  onUploadFile($event) {
    this.uploading = true;
    this.filename = $event.target.files[0].name;
    const url = `${window['env'].baseUrl}attach-file-workflow`;
    const file = $event.target.files[0];
    const formData = new FormData();
    const reportId = this.workflowItem['report']['id'];
    formData.append('file', file);
    formData.append('reportId', reportId.toString());
    // Intentionally not capturing subscription:
    // mutating HTTP request must run to completion; do not cancel on component destroy
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.attachFileService.uploadFile(file, url, formData).subscribe({
      next: event => {
        if (event.progress !== undefined) {
          this.uploadProgress = event.progress;
        }
        if (event.response) {
          this.responseMessage = event.response.message;
          this.testFileId = this.selectedReportId = event.response.attach_file_id;
          this.getTestWorkflowFiles();
        }
      },
      error: error => {
        this.toastrService.show('', error.error, { duration: 2000, status: 'danger' });
        this.responseMessage = null;
        this.uploading = false;
        this.testFileId = 0;
      },
      complete: () => {
        if (this.responseMessage) {
          this.toastrService.show('', this.responseMessage, { duration: 2000, status: 'success' });
        }
        this.responseMessage = null;
        this.uploading = false;
      },
    });
  }
  onClosePopup() {
    this.onClose.emit();
  }
  cancelUpload() {
    this.uploading = false;
    this.attachFileService.cancelUpload();
  }
  getTestWorkflowFiles() {
    this.templateService.getTestWorkflowReports(this.workflowItem['report']['id']).then(
      res => {
        this.reports = res;
      },
      error => {},
    );
  }
  cleanFilename(fileName) {
    return fileName.replace(/^[^_]+_/, '');
  }
  onSelectedChange($event) {
    this.selectedReportId = $event;
  }
  onTestTriggerBtn() {
    this.onTestTrigger.emit(this.selectedReportId);
  }
}
