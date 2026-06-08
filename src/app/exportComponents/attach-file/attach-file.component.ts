import { Component, Output, EventEmitter, Input, ViewChild } from '@angular/core';
import { NbTooltipDirective } from '@nebular/theme';

@Component({
  standalone: false,
  selector: 'ngx-attach-file',
  templateUrl: './attach-file.component.html',
  styleUrls: ['./attach-file.component.scss'],
})
export class AttachFileComponent {
  @Input() disabled: boolean;
  @Input() replaceId: number | null;
  @Input() currentType: string;
  @Input() tooltip: string = '';
  @Output() onAttachFile = new EventEmitter();

  getClassName(): string {
    return '.attachFileInput' + (this.replaceId ?? '');
  }

  handle(e) {
    this.onAttachFile.emit(e.target.files[0]);
    const attachFileInput = document.querySelector<HTMLInputElement>(this.getClassName());
    if (attachFileInput) {
      attachFileInput.value = '';
    }
  }
}
