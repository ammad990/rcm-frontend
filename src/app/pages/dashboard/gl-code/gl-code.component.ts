import { Component, Input } from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-gl-code',
  templateUrl: './gl-code.component.html',
  styleUrls: ['./gl-code.component.scss'],
})
export class GlCodeComponent {
  @Input() glCodes: string[] = [];
  glUrl: string =
    'https://support.arproactive.com/percentage-collected-report-pcc#:~:text=GL%20numbers%20used%20for%20write%2Doffs%3A';
  constructor() {}
}
