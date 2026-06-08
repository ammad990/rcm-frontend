import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {TemplateHelperService} from '../../../template-helper.service';

@Component({
  standalone: false,
  selector: 'ngx-form-activity-ar-proactive',
  templateUrl: './form-activity-ar-proactive.component.html',
  styleUrls: ['./form-activity-ar-proactive.component.scss'],
})
export class FormActivityArProactiveComponent implements OnInit {

  constructor(
    private router: Router,
    public templateService: TemplateHelperService,
  ) { }

  ngOnInit(): void {
  }

  nextStep() {
    this.templateService.saveWorkflowSettings();
  }

}
