import {Component, EventEmitter, OnInit, Input, Output, ViewChild, ElementRef} from '@angular/core';
import {UntypedFormGroup, UntypedFormControl, Validators} from '@angular/forms';
import {SupportData} from '../../../@core/data/support';
import {NbToastrService} from '@nebular/theme';

@Component({
  standalone: false,
  selector: 'ngx-support',
  templateUrl: './support.component.html',
  styleUrls: ['./support.component.scss'],
})
export class SupportComponent implements OnInit {
  get f() {
    return this.supportForm.controls;
  }
  @Input() ref;
  @Output() onBackButton: EventEmitter<boolean> = new EventEmitter();
  @ViewChild('fileInput', { static: false }) fileInputRef!: ElementRef<HTMLInputElement>;
  formSend: boolean;
  title: string = 'support';
  files: File[] = [];
  selectedFileName: string = 'No file chosen';
  categorySelected: string = 'Report a bug';
  supportForm = new UntypedFormGroup( {
    topic: new UntypedFormControl('', [Validators.required]),
    category: new UntypedFormControl(this.categorySelected, [Validators.required]),
    details: new UntypedFormControl('', [Validators.required]),
    attachments: new UntypedFormControl(null ),
  });
  ckConfig = {
    toolbar: [
      {name: 'basicstyles', items: ['Bold', 'Italic']},
      {name: 'paragraph', items: ['NumberedList', 'BulletedList']},
    ],
    language: 'en',
    contentsCss: ['body {font-size: 16px; font-family: Open Sans, sans-serif; line-height: 24px}'],
  };
  constructor(
    private supportService: SupportData,
    private toastrService: NbToastrService,
  ) {this.formSend = true; }

  ngOnInit(): void {
  }
  onSubmit() {
    this.supportService.setSupport(this.supportForm.value).then((data) => {
      this.formSend = false;
      this.title = 'submitted';
      this.toastrService.show('', data.message, { duration: 2000, status: 'success' });
    });
  }
  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files) {
      return;
    }
    for (let i = 0; i < input.files.length; i++) {
      this.files.push(input.files[i]);
    }
    this.supportForm.patchValue({ attachments: this.files });
  }
  triggerFileInput(): void {
    this.fileInputRef.nativeElement.click();
  }
  removeFile($event, index: number): void {
    this.files.splice(index, 1);
    this.supportForm.patchValue({ attachments: this.files });
    $event.preventDefault();
  }
}
