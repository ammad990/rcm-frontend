import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  Renderer2,
  ViewChild,
  Inject,
  ViewChildren,
  QueryList,
} from "@angular/core";
import { CommonFunctions } from "../../@core/data/common";
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  UntypedFormControl,
} from "@angular/forms";
import { debounceTime, distinctUntilChanged, switchMap } from "rxjs/operators";
import { of, Subscription } from "rxjs";
import { Observable, combineLatest } from "rxjs";
import { APP_CONFIG, AppConfig } from "../../app-config.module";
import {
  NbPopoverDirective,
  NbToastrService,
  NbDialogService,
} from "@nebular/theme";
import {
  ResidentItem,
  FacilityItem
} from '../../@core/data/resident';
import { FacilitiesData } from "../../../app/@core/data/facilitie";
import { ResidentData } from "../../@core/data/resident";
import * as moment from "moment";

@Component({
  standalone: false,
  selector: "ngx-new-resident",
  templateUrl: "./new-resident.component.html",
  styleUrls: ["./new-resident.component.scss"],
})
export class NewResidentComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  constructor(
    public commonFunctions: CommonFunctions,
    private fb: FormBuilder,
    @Inject(APP_CONFIG) public config: AppConfig,
    private facilitiesService: FacilitiesData,
    private residentService: ResidentData
  ) {}
  @ViewChild("textSearch") textSearch: ElementRef;
  @ViewChildren(NbPopoverDirective) popovers: QueryList<NbPopoverDirective>;
  @Output() close: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() save: EventEmitter<FormGroup> = new EventEmitter<FormGroup>();
  residentForm: FormGroup;
  searchControl = new UntypedFormControl();
  facilityList: Array<FacilityItem>;
  selectedItem;
  residentList: ResidentItem[];
  resident : ResidentItem;
  error_type: string = "success";
  confirm_error_type: string = "success";
  ngOnInit(): void {
    this.residentForm = this.initializeResidentForm();
    this.getFacilities();
    this.subscriptions$.add(
      combineLatest([
        this.residentForm.get("resident_id")?.valueChanges.pipe(
          debounceTime(600), // Debounce for resident_id
          distinctUntilChanged()
        ),
        this.residentForm.get("confirm_resident_id")?.valueChanges.pipe(
          debounceTime(600), // Debounce for confirm_resident_id
          distinctUntilChanged()
        ),
      ])
        .pipe(distinctUntilChanged(), debounceTime(600))
        .subscribe(() => {
          if (!this.residentForm.errors?.residentIdMismatch) {
            this.getResident();
            return;
          }
          this.confirm_error_type = "error";
          this.error_type = "success";
        }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  initializeResidentForm(): FormGroup {
    return this.fb.group(
      {
        first_name: ["", Validators.required],
        middle_name: [""],
        last_name: ["", Validators.required],
        birth_date: [""],
        facility_id: ["", Validators.required],
        resident_id: ["", Validators.required],
        confirm_resident_id: ["", Validators.required],
      },
      {
        validators: this.matchResidentId,
      }
    );
  }
  matchResidentId(control: AbstractControl): { [key: string]: boolean } | null {
    const residentId = control.get("resident_id")?.value;
    const confirmResidentId = control.get("confirm_resident_id")?.value;
    return residentId === confirmResidentId
      ? null
      : { residentIdMismatch: true };
  }
  beforeOpenPopOver() {
    setTimeout(() => {
      this.searchControl.setValue("");
      this.textSearch?.nativeElement.focus();
    }, 0);
  }
  filterResidents(facilityList) {
    return this.searchControl.value
      ? facilityList.filter((facility) =>
          facility.name
            .toLowerCase()
            .includes(this.searchControl.value.toLowerCase())
        )
      : facilityList;
  }
  getFacilities(): void {
    this.facilitiesService
      .getFacilities(true)
      .toPromise()
      .then((res) => {
        this.facilityList = res;
      });
  }
  onSelectFacility(item) {
    this.selectedItem = item;
    this.popovers
      .find((popover) => popover._popoverClass === "select-facility-popover")
      ?.hide();
    this.residentForm.patchValue({ facility_id: item.id });
    this.validateResident();
  }

  highlightSearch(text: string, searchText: string): string {
    if (!searchText || !text) {
      return text;
    }
    const pattern = searchText.replace(
      /[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g,
      "\\$&"
    );
    const regex = new RegExp(pattern, "gi");
    return text.replace(
      regex,
      (match) => `<span class="search-highlight">${match}</span>`
    );
  }
  onCancel() {
    this.close.emit();
  }
  onSave() {
    let dateFormat = null;
    if (this.residentForm.value.birth_date) {
      dateFormat = moment(
        this.residentForm.value.birth_date,
        "MM/DD/YYYY"
      ).format("YYYY-MM-DD");
    }
    const residentData: any = {
      resident_id: this.residentForm.value.resident_id,
      first_name: this.residentForm.value.first_name,
      middle_name: this.residentForm.value.middle_name,
      last_name: this.residentForm.value.last_name,
      facility_id: this.residentForm.value.facility_id,
      facility_code: this.selectedItem.code,
      birth_date: dateFormat,
    };
    this.save.emit(residentData);
  }
  getResident() {
    let residentId = this.residentForm.value.resident_id;
    this.residentService.getResidentsWithFacility(residentId).then((data) => {
      this.residentList = Array.isArray(data) ? data : [data];
      this.error_type = "success";
      this.confirm_error_type = "success";
      this.validateResident();
    });
  }
  validateResident() {
    if (this.residentList && this.residentList.length > 0) {
      let matchFound = false;
      this.resident = this.residentList[0];
      this.residentList.forEach((resident) => {
        if (resident?.facility_id === this.selectedItem?.id) {
          matchFound = true;
          this.resident = resident;
        }
      });
      if (matchFound) {
        this.error_type = "error";
      } else {
        this.error_type = "warning";
      }
    }
  }
  facilityName() {
    let name =  this.selectedItem.name;
    if(name.length > 16) {
      return name.substring(0, 16)+'...';
    }
    return name;
  }
}
