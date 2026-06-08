import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NbToastrService, NbTagComponent } from '@nebular/theme';
import { DashboardData } from '../../../@core/data/dashboard';
import { CommonFunctions } from '../../../@core/data/common';
import { Subscription } from 'rxjs';
@Component({
  standalone: false,
  selector: 'ngx-percent-collected-report',
  templateUrl: './percent-collected-report.component.html',
  styleUrls: ['./percent-collected-report.component.scss'],
})
export class PercentCollectedReportComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  glCodes: string[] = [];
  originalGlCodes: string[] = [];
  @ViewChild('tagInput') tagInput;
  externalReports = [];
  glUrl: string =
    'https://support.arproactive.com/percentage-collected-report-pcc#:~:text=GL%20numbers%20used%20for%20write%2Doffs%3A';
  constructor(
    private toastrService: NbToastrService,
    private dashboardService: DashboardData,
    private commonFunctions: CommonFunctions,
  ) {}
  ngOnInit() {
    this.subscriptions$.add(
      this.dashboardService.getExternalReports().subscribe(response => {
        this.externalReports = response.data;
        const glCodesResponse = response?.data?.[0]?.gl_codes ?? [];
        const sortedGlCodes =
          Array.isArray(glCodesResponse) && glCodesResponse.length > 0
            ? this.commonFunctions.sortGlCodes(glCodesResponse)
            : [];

        this.glCodes = sortedGlCodes;
        this.originalGlCodes = [...sortedGlCodes];
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  isModified(): boolean {
    return JSON.stringify(this.glCodes) !== JSON.stringify(this.originalGlCodes);
  }

  saveGlCode() {
    // Intentionally not capturing subscription:
    // mutating HTTP request must run to completion; do not cancel on component destroy
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.dashboardService.createOrUpdateGlCodes(this.glCodes).subscribe({
      next: response => {
        this.toastrService.show('', response.message, {
          duration: 2500,
          destroyByClick: true,
          status: 'success',
        });
      },
      error: error => {
        this.toastrService.show('', 'Failed to save GL codes', {
          status: 'danger',
          destroyByClick: true,
          duration: 3500,
        });
      },
    });
    this.originalGlCodes = this.glCodes;
  }

  onTagRemove(tagToRemove: NbTagComponent): void {
    this.glCodes = this.glCodes.filter(tree => tree !== tagToRemove.text);
  }

  onTagAdd(value): void {
    const trimmedValue = value.trim();
    const isValid = /^[a-zA-Z0-9-]+$/.test(trimmedValue); // allowed input 0-9,dash and letters
    if (!isValid) {
      const error = 'Only letters, numbers, and dashes are allowed for GL codes.';
      this.toastrService.show('', error, {
        status: 'danger',
        destroyByClick: true,
        duration: 3500,
      });
      this.tagInput.nativeElement.value = '';
      return;
    }

    const exists = this.glCodes.some(code => code.toLowerCase() === trimmedValue.toLowerCase());

    if (!exists) {
      this.glCodes = [...this.glCodes, value];
    }
    this.tagInput.nativeElement.value = '';
  }
}
