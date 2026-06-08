import {AfterViewInit, Component, ElementRef, ViewChild} from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
})
export class FilterComponent implements AfterViewInit {

  @ViewChild('filterBlock') filterBlock: ElementRef;

  filterHasContent: boolean = true;

  ngAfterViewInit(): void {
    this.filterHasContent = this.filterBlock.nativeElement.textContent.trim() !== '';
  }

}
