import { Component, OnInit, EventEmitter, Output} from '@angular/core';
import { Router } from '@angular/router';
import {TemplateHelperService} from '../../../template-helper.service';

@Component({
  standalone: false,
  selector: 'ngx-form-by-report',
  templateUrl: './form-by-report.component.html',
  styleUrls: ['./form-by-report.component.scss'],
})
export class FormByReportComponent implements OnInit {
  selectedSoftware: string = 'PCC';
  @Output() selectReportOption: EventEmitter<any> = new EventEmitter<any>();
  constructor(private router: Router) { }

  ngOnInit(): void {
    this.selectReportOption.emit(this.selectedSoftware);
  }


  nextStep() {
    this.router.navigate(['/pages/workflows-templates/new-which-report']);
  }
  onSelect($event: any) {
    this.selectedSoftware = $event;
    this.selectReportOption.emit(this.selectedSoftware);
  }

}
