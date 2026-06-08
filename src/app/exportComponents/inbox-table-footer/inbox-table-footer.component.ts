
import { Component, Input, TemplateRef, ViewChild, OnChanges, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { CommonFunctions } from '../../@core/data/common';
import { TasksResponse } from '../../@core/data/inbox';
type InboxColumn = {
  id: string;
  title?: string;
  checked?: boolean;
};
@Component({
  selector: 'ngx-inbox-table-footer',
  standalone: false,
  templateUrl: './inbox-table-footer.component.html',
  styleUrls: ['../inbox-table/inbox-table.component.scss', './inbox-table-footer.component.scss']
})
export class InboxTableFooterComponent {

  @Input() inboxPageData: TasksResponse;
  @Input() hideColumns: string[];
  @Input() columns: any;
  footerCols: Array<InboxColumn & { displayIndex: number }> = [];
  lastVisibleFooterId: string | null = null;
  @ViewChild('customTotalPopup') customTotalPopup: TemplateRef<any>;
  baseBuckets = [30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360];
  extraBuckets = [390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690];
  constructor(public commonService: CommonFunctions) { }
  ngOnChanges(changes: SimpleChanges): void {
    this.buildFooterCols();
  }

  setCustomItem(value) {
    if (parseFloat(value) == 0) {
      return '-';
    } else if (value < 0) {
      return '-$' + this.commasFormatString(Math.round(value.substring(1)));
    } else {
      return '$' + this.commasFormatString(Math.round(value));
    }
  }
  commasFormatString(value) {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  trackByColId = (_: number, col: { id: string }) =>
  (col?.id ?? '').toLowerCase();

  private buildFooterCols(): void {
    if (!Array.isArray(this.columns)) {
      this.footerCols = [];
      this.lastVisibleFooterId = null;
      return;
    }
    this.footerCols = this.columns
      .map((c: any, idx: number) => ({ ...c, displayIndex: idx }))
      .filter(c => !this.excludeFromFooter(c.id));
    const visible = this.footerCols.filter(c => !!c.checked);
    this.lastVisibleFooterId = visible.length
      ? (visible[visible.length - 1].id ?? null)
      : null;
  }
  private excludeFromFooter(id: string): boolean {
    if (!id) return true;
    const lower = id.toLowerCase();
    return lower === 'total' || lower === 'current' || /^bucket_/.test(lower);
  }
}
