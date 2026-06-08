import { Component, EventEmitter, Input, OnInit, Output, ViewChild,  ViewChildren,
  QueryList, ElementRef} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { NbPopoverDirective, NbPosition, NbTrigger } from '@nebular/theme'
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  UntypedFormControl,
} from "@angular/forms";
import {CommonFunctions} from '../../@core/data/common';

@Component({
  standalone: false,
  selector: 'ngx-user-search-list',
  templateUrl: './user-search-list.component.html',
  styleUrls: ['./user-search-list.component.scss'],
})
export class UserSearchListComponent {
  @ViewChild(NbPopoverDirective) popoverResident: NbPopoverDirective;
  @ViewChildren(NbPopoverDirective) popovers: QueryList<NbPopoverDirective>;
  @Output() onSelect: EventEmitter<any> = new EventEmitter();
  @Input() data: any;
  @Input() selectedItem: any;
  @Input() message: string;
  @Input() classStyle: string;
  @Input() displayList: string = 'bottom';
  @Input() userType: boolean = false;
  @Input() labelTrim: number = 100;
  @Input() disabled: boolean = false;
  @ViewChild("textSearch") textSearch: ElementRef;
  searchControl = new UntypedFormControl();
  constructor(public commonFunctions: CommonFunctions) {
  }
  ngOnInit(): void {
  }
  beforeOpenPopOver() {
    setTimeout(() => {
      this.searchControl.setValue("");
      this.textSearch?.nativeElement.focus();
    }, 0);
  }
  filterList(list) {
    const searchValue = this.searchControl.value?.toLowerCase();
    if (!searchValue) {
      return list;
    }
    return this.data.filter((item) => {
      const fullName = `${item.first_name || ''} ${item.last_name || ''}`.toLowerCase();
      return (
        item.first_name?.toLowerCase().includes(searchValue) ||
        item.last_name?.toLowerCase().includes(searchValue) ||
        fullName.includes(searchValue)
      );
    });
  }
  onSelectList(item) {
    this.selectedItem = item;
    this.popoverResident.hide();
    this.onSelect.emit(this.selectedItem);
  }
  highlightSearch(item:any , firstName: string, lastName: string, searchText: string): string {
    let role = '';
    let listStype = '<span>&#9679;</span>';
    if(this.userType) {
        role = item?.roles?.[0]?.name ? ` (${item.roles[0].name})` : '';
    }
    if (!searchText) {
      return `${listStype} ${firstName || ''} ${lastName || ''} ${role}`.trim();
    }
    const pattern = searchText.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&");
    const regex = new RegExp(pattern, "gi");
    const highlightedFirstName = firstName
      ? firstName.replace(regex, (match) => `<span class="search-highlight">${match}</span>`)
      : '';
    const highlightedLastName = lastName
      ? lastName.replace(regex, (match) => `<span class="search-highlight">${match}</span>`)
      : '';

    return `${listStype} ${highlightedFirstName} ${highlightedLastName} ${role}`.trim();
  }
  getLabel() {
    let label = this.commonFunctions.getUserName(this.selectedItem.first_name, this.selectedItem.last_name);
    if(this.userType) {
      let type = this.selectedItem?.roles?.[0]?.name ? ` (${this.selectedItem?.roles[0]?.name})` : '';
      label = label + type + (this.selectedItem?.deleted_at !== null ? '(deleted)' : '');
    }

    return label.length > this.labelTrim ? label.substring(0, this.labelTrim) + '...' : label;
  }
}
