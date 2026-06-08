import { Component, ElementRef, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { FacilitiesData } from '../../../@core/data/facilitie';
import { NbToastrService } from '@nebular/theme';
import { CommonFunctions } from '../../../@core/data/common';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-facilities',
  templateUrl: './facilities.component.html',
  styleUrls: ['./facilities.component.scss'],
})
export class FacilitiesComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  constructor(
    private facilityService: FacilitiesData,
    private toastrService: NbToastrService,
    public commonService: CommonFunctions,
  ) {}
  facilityList;
  facilityShowList;
  buttonSubmit: boolean;
  editingFacility = [];
  mainAdminData;
  filterState = new UntypedFormGroup({
    id: new UntypedFormControl(null),
    name: new UntypedFormControl(''),
    enabled: new UntypedFormControl(null),
    npi: new UntypedFormControl(null),
    address: new UntypedFormControl(''),
    tax_id: new UntypedFormControl(null),
  });
  @ViewChild('textSearch') textSearch: ElementRef;
  @ViewChild('idSearch') idSearch: ElementRef;
  @ViewChild('npiSearch') npiSearch: ElementRef;
  @ViewChild('addressSearch') addressSearch: ElementRef;
  @ViewChild('taxIdSearch') taxIdSearch: ElementRef;
  @Output() toggleLoader = new EventEmitter();
  ngOnInit(): void {
    this.subscriptions$.add(
      this.filterState.valueChanges.subscribe(res => {
        this.facilityShowList = this.facilityList;
        if (res.id) {
          this.facilityShowList = this.facilityList.filter(i => i.code.toLowerCase().includes(res.id.toLowerCase()));
        }
        if (res.name) {
          this.facilityShowList = this.facilityShowList.filter(i =>
            i.name.toLowerCase().includes(res.name.toLowerCase()),
          );
        }
        if (res.enabled !== null && res.enabled !== 'All') {
          this.facilityShowList = this.facilityShowList.filter(i => i.enabled === res.enabled);
        }
        if (res.npi) {
          this.facilityShowList = this.facilityShowList.filter(i => i.npi?.toString().includes(res.npi.toString()));
        }
        if (res.address) {
          this.facilityShowList = this.facilityShowList.filter(i =>
            i.address?.toLowerCase().includes(res.address.toLowerCase()),
          );
        }
        if (res.tax_id) {
          this.facilityShowList = this.facilityShowList.filter(i =>
            i.tax_id?.toString().includes(res.tax_id.toString()),
          );
        }
      }),
    );
    this.subscriptions$.add(
      this.facilityService.getFacilities().subscribe(facilities => {
        this.facilityList = facilities;
        this.facilityShowList = [...this.facilityList];
        this.toggleLoader.emit(true);
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  filterList() {}
  toggleShowPassword() {
    this.filterState.patchValue({ name: '' });
    this.textSearch.nativeElement.focus();
  }
  toggleIdField() {
    this.filterState.patchValue({ id: '' });
    this.idSearch.nativeElement.focus();
  }

  toggleNpiField() {
    this.filterState.patchValue({ npi: '' });
    this.npiSearch.nativeElement.focus();
  }

  toggleAddressField() {
    this.filterState.patchValue({ address: '' });
    this.addressSearch.nativeElement.focus();
  }

  toggleTaxIdField() {
    this.filterState.patchValue({ tax_id: '' });
    this.taxIdSearch.nativeElement.focus();
  }

  onToggleChange($event, facility, column: 'enabled') {
    const current = this.facilityList.find(i => i.id === facility.id);
    current[column] = $event ? 1 : 0;
    const currentShow = this.facilityShowList.find(i => i.id === facility.id);
    currentShow[column] = $event ? 1 : 0;
    if (this.editingFacility.some(i => i.id === facility.id)) {
      this.editingFacility.find(i => i.id === facility.id)[column] = $event ? 1 : 0;
    } else {
      const newData = { ...this.facilityList.find(i => i.id === facility.id) };
      newData[column] = $event ? 1 : 0;
      this.editingFacility.push(newData);
    }
  }
  onCommentsSave() {
    this.buttonSubmit = true;
    let url = '?';
    this.editingFacility.forEach((item, index) => {
      url += `data[${index}][id]=${item.id}&data[${index}][enabled]=${item.enabled}&`;
    });
    // Intentionally not capturing subscription:
    // mutating HTTP request must run to completion; do not cancel on component destroy
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.facilityService.commentAllowed(url).subscribe(
      data => {
        this.editingFacility = [];
        this.buttonSubmit = false;
        this.toastrService.show('', data.message, { duration: 2000, status: 'success' });
      },
      error => {
        this.buttonSubmit = false;
        this.toastrService.show(error.detail.join(' \n'), error.title, {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
      },
    );
  }

  editingFields: { [facilityId: number]: { [fieldName: string]: boolean } } = {};
  editingForms: { [facilityId: number]: UntypedFormGroup } = {};

  isFieldEditing(facilityId: number, fieldName: string): boolean {
    return !!this.editingFields[facilityId]?.[fieldName];
  }

  onEditClick(facility: any, fieldName: string): void {
    if (!this.editingFields[facility.id]) {
      this.editingFields[facility.id] = {};
    }

    if (!this.editingForms[facility.id]) {
      this.editingForms[facility.id] = new UntypedFormGroup({});
    }

    const initialValue = facility[fieldName] || '';

    facility[fieldName + 'new'] = initialValue;

    this.editingForms[facility.id].addControl(fieldName, new UntypedFormControl(initialValue));

    this.editingFields[facility.id][fieldName] = true;
  }

  onInputChange(event: Event, facility: any, fieldName: string): void {
    const inputElement = event.target as HTMLInputElement;
    const value = inputElement.value;

    facility[fieldName + 'new'] = value;

    if (this.editingForms[facility.id] && this.editingForms[facility.id].get(fieldName)) {
      this.editingForms[facility.id].get(fieldName).setValue(value);
    }
  }

  onSaveClick(facility: any, fieldName: string, toaster_title: string, value: any, event: string): void {
    let url = '?';
    let valueToSave;

    if (event === 'onKeyPress') {
      valueToSave = value;
      facility[fieldName + 'new'] = value;

      if (this.editingForms[facility.id]?.get(fieldName)) {
        this.editingForms[facility.id].get(fieldName).setValue(value);
      }
    } else {
      valueToSave = this.editingForms[facility.id]?.get(fieldName)?.value;
    }

    url += `data[0][id]=${facility.id}&data[0][${fieldName}]=${valueToSave === null ? '' : encodeURIComponent(valueToSave || '')}`;

    // Intentionally not capturing subscription:
    // mutating HTTP request must run to completion; do not cancel on component destroy
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.facilityService.commentAllowed(url).subscribe(
      data => {
        facility[fieldName] = valueToSave;

        this.cleanupFormControls(facility.id, fieldName);

        this.toastrService.show('', toaster_title + ' has been saved', { duration: 2000, status: 'success' });
      },
      error => {},
    );
  }
  onCancelClick(facility: any, fieldName: string): void {
    this.cleanupFormControls(facility.id, fieldName);
  }

  private cleanupFormControls(facilityId: number, fieldName: string): void {
    if (this.editingForms[facilityId]) {
      this.editingForms[facilityId].removeControl(fieldName);

      if (Object.keys(this.editingForms[facilityId].controls).length === 0) {
        delete this.editingForms[facilityId];
      }
    }

    if (this.editingFields[facilityId]) {
      delete this.editingFields[facilityId][fieldName];
      if (Object.keys(this.editingFields[facilityId]).length === 0) {
        delete this.editingFields[facilityId];
      }
    }
  }

  onCopyClick(value: string, module: string): void {
    navigator.clipboard
      .writeText(value || '')
      .then(() =>
        this.toastrService.show('', module + ' copied to your clipboard!', { duration: 2000, status: 'success' }),
      );
  }
}
