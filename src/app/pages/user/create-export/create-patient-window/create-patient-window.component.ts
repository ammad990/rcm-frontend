import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {LocalDataSource} from 'angular2-smart-table';
import {TextFilterComponent} from '../../list/text-filter/text-filter.component';
import { StorageService } from '../../../../@core/utils/storage.service';

@Component({
  standalone: false,
  selector: 'ngx-create-patient-window',
  templateUrl: './create-patient-window.component.html',
  styleUrls: ['./create-patient-window.component.scss'],
})
export class CreatePatientWindowComponent implements OnInit {
  @Input() user: any;
  @Input() companyTexts: string;
  @Output() onBack: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onSave = new EventEmitter();
  constructor() { }
  tableSettings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      name: {
        title: 'Company',
        type: 'string',
        edit: false,
        filter: {
          type: 'custom',
          component: TextFilterComponent,
        },
      },
      external_id: {
        title: 'Company ID',
        type: 'string',
        edit: false,
        sort: true,
        sortDirection: 'asc',
        filter: {
          type: 'custom',
          component: TextFilterComponent,
        },
      },
    },
  };
  source: LocalDataSource = new LocalDataSource();

  ngOnInit(): void {
    this.source.load(this.createSource());
    const currentCompany = JSON.parse(StorageService.getItem('ARP-user')).company;
    this.companyTexts = '(' + currentCompany.name + ' id ' + currentCompany.external_id + ')';
  }
  createSource(): any[] {
    const toSet = [];
    if (this.user.child_users_companies && this.user.child_users_companies.length)
      toSet.push(...this.user.child_users_companies);
    if (this.user.parent_users_companies && this.user.parent_users_companies.length)
      toSet.push(...this.user.parent_users_companies);
    if (this.user.company)
      toSet.push(this.user.company);
    const companies = new Set(toSet);
    return Array.from(companies);
  }

}
