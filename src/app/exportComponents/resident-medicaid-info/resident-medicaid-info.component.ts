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
import {CommonFunctions} from '../../@core/data/common';

@Component({
  standalone: false,
  selector: 'ngx-resident-medicaid-info',
  templateUrl: './resident-medicaid-info.component.html',
  styleUrls: ['./resident-medicaid-info.component.scss'],
})
export class ResidentMedicaidInfoComponent implements OnInit {
  @Input() medicaidId: number;
  @Input() medicareBeneficiaryId: string;
  @Input() residentDetails: boolean = false;
  constructor(public commonFunctions: CommonFunctions) { }

  ngOnInit(): void {
  }
  getHighlight(type) {
    return "Copy the "+type+" to your clipboard";
  }
}
