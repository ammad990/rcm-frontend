import { Component, OnInit, Input } from '@angular/core';
import { StorageService } from '../../../@core/utils/storage.service';

@Component({
  standalone: false,
  selector: 'ngx-one-column-layout',
  styleUrls: ['./one-column.layout.scss'],
  template: `
    <nb-layout>
      <nb-layout-header fixed>
        <ngx-header [menuItems]="menuItems"></ngx-header>
      </nb-layout-header>

      <nb-layout-column>
        <ng-content select="router-outlet"></ng-content>
      </nb-layout-column>
    </nb-layout>
  `,
})
export class OneColumnLayoutComponent {
  @Input() menuItems: any[] = [];
}
