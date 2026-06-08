import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-tour-popup',
  templateUrl: './tour-popup.component.html',
  styleUrls: ['./tour-popup.component.scss'],
})
export class TourPopupComponent {
  @Output() tourStart = new EventEmitter<void>();
  @Output() popupClose = new EventEmitter<void>();

  startTour() {
    this.tourStart.emit();
    this.closePopup();
  }

  closePopup() {
    this.popupClose.emit();
  }
}
