import { Component, OnInit } from '@angular/core';
import {UploadsData} from '../../@core/data/uploads';
import {NbToastrService} from '@nebular/theme';

@Component({
  standalone: false,
  selector: 'ngx-uploads',
  templateUrl: './uploads.component.html',
  styleUrls: ['./uploads.component.scss'],
})
export class UploadsComponent implements OnInit {
  fileToUpload: File = null;
  baseUrl = window['env'].baseUrl;
  buttonSubmit: boolean;
  constructor(
    private uploadsService: UploadsData,
    private toastrService: NbToastrService,
  ) {}

  ngOnInit(): void {
  }
  handleFileInput(files) {
    this.fileToUpload = files[0];
  }
  onFileUpload() {
    this.buttonSubmit = true;
    const formData = new FormData();
    formData.append('report_name', 'Optima_Therapy ');
    formData.append('report', 'this.uploader.queue[0].file.rawFile, this.uploader.queue[0].file.name');
    this.uploadsService.uploadFile(this.fileToUpload).then(data => {
      this.fileToUpload = null;
      this.buttonSubmit = false;
      this.toastrService.show('', data.message, { duration: 2000, status: 'success' });
    }, error => {
      this.buttonSubmit = false;
      this.toastrService.show(
        error.detail.join(' \n'),
        error.title,
        { status: 'danger', destroyByClick: true, duration: 5000 });
    });
  }
}
