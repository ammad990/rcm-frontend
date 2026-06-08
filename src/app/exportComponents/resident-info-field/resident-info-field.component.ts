import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  Renderer2,
  ViewChild,
} from '@angular/core';
import {ResidentData, ResidentInfo} from '../../@core/data/resident';

@Component({
  standalone: false,
  selector: 'ngx-resident-info-field',
  templateUrl: './resident-info-field.component.html',
  styleUrls: ['./resident-info-field.component.scss'],
})
export class ResidentInfoFieldComponent implements OnInit {
  saveEnable: boolean;
  createdInfo: boolean;
  get description(): string | null {
    return this._description;
  }
  set description(value: string | null) {
    this._description = value;
    this.saveEnable = this.residentDescription
      ? this.residentDescription.summary === this.description
      : value === null;

  }
  private _description = null;
  showTextarea: boolean;
  @Input() residentDescription: ResidentInfo;
  @Input() residentId: number;
  @Output() onSaveInfo: EventEmitter<ResidentInfo> = new EventEmitter<ResidentInfo>();
  @ViewChild('infoInput') infoInput: ElementRef;
  constructor(private residentData: ResidentData, private renderer: Renderer2) { }

  ngOnInit(): void {
    this.description = this.residentDescription ? this.residentDescription.summary : null;
    this.renderer.listen('window', 'click', (e) => {
      if (this.showTextarea && e.target !== this.infoInput.nativeElement) {
      let isSuccess, isCancel;
      isSuccess = e.path?.some(i => {
        if (i.classList && i.classList.length > 0 ) {
          return i.classList.contains('successButtonInfoText');
        }
      });
      isCancel = e.path?.some(i => {
        if (i.classList && i.classList.length > 0 ) {
          return i.classList.contains('cancelButtonInfoText');
        }
      });
      }
    });
  }
  onEdit() {
    if (this.residentId) {
      if (this.residentDescription || this.createdInfo) {
        this.residentData.putResidentInfo( this.residentId, {summary: this.description}).then( (data: ResidentInfo) => {
          this.onSaveEditInfo(data);
        });
      } else {
        this.residentData.postResidentInfo(this.residentId, {summary: this.description}).then( (data: ResidentInfo) => {
          this.onSaveEditInfo(data);
        });
      }
    }
  }
  onSaveEditInfo(data) {
    this.description = data.summary;
    this.createdInfo = true;
    this.saveEnable = true;
    this.showTextarea = false;
    this.onSaveInfo.emit(data);
  }
  replaceSpaceToBr(value) {
    return value ? JSON.parse(JSON.stringify(value)).replace(/\n/g, '<br />') : '';
  }
}
