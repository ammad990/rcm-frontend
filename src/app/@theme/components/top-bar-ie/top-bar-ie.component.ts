import { Component, OnInit } from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-top-bar-ie',
  templateUrl: './top-bar-ie.component.html',
  styleUrls: ['./top-bar-ie.component.scss'],
})
export class TopBarIEComponent implements OnInit {
  isVisible: boolean = false;
  editorName: string = '';
  constructor() { }

  ngOnInit(): void {
    this.editorName = this.getBrowserName(navigator.userAgent);
    if (this.editorName !== '' && this.editorName !== "Chrome") {
      this.isVisible = true;
    }
  }
  getBrowserName(userAgent): string {
    if (userAgent.includes('Chrome') && userAgent.includes('Safari') && !userAgent.includes('Edg')) {
      return 'Chrome';
    } else if (userAgent.includes('Firefox')) {
      return 'Firefox';
    } else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
      return 'Safari';
    } else if (userAgent.includes('Edg')) {
      return 'Edge';
    } else if (userAgent.includes('OPR') || userAgent.includes('Opera')) {
      return 'Opera';
    } else if (userAgent.includes('MSIE') || userAgent.includes('Trident')) {
      return 'Internet Explorer';
    } else {
      return 'Unknown';
    }
  }
}
