import { Component, OnInit } from '@angular/core';
import { TemplateHelperService } from '../../../template-helper.service';

@Component({
  standalone: false,
  selector: 'ngx-header-card',
  templateUrl: './header-card.component.html',
  styleUrls: ['./header-card.component.scss'],
})
export class HeaderCardComponent implements OnInit {
  params;
  constructor(public templateService: TemplateHelperService) {}

  ngOnInit(): void {
    this.params = this.templateService.getWorkflowTemplateParams();
  }

  getName(str) {
    return str.includes('Resident') ? 'Patient' : str;
  }
}
