import {AfterViewInit, Component, EventEmitter, Input,  Output} from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-pagination',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent implements AfterViewInit {
  @Input() id: string;
  @Input() per_page: number | string;
  @Input() current_page: number| string;
  @Input() total: number| string;
  @Input() per_page_length: number[] = [25, 50, 100, 200];
  @Output() onPageChange: EventEmitter<number> = new EventEmitter();
  @Output() onSetPerPage: EventEmitter<number> = new EventEmitter();
  constructor() {}
  ngAfterViewInit() {
   this.addPopover();
   this.addEventToButtons();
  }
  customTooltip(column, text: string) {
    if (column) {
     this.removeElement(column);
     this.addClassPointer(column);
     if (column.classList.contains('nextArrow')) {
      column.innerHTML += '<div class="hide position-absolute popoverBlock pagination"><p>' + text + '</p></div>';
     }
     if (column.classList.contains('prevArrow')) {
      column.innerHTML += '<div class="hide position-absolute popoverBlockPrevious pagination"><p>' + text + '</p></div>';
     }
      column.addEventListener('mouseover', function (event) {
        if (!column.classList.contains('disabled')) {
          if (column.classList.contains('nextArrow')) {
            column.getElementsByClassName('popoverBlock')[0].classList.add('show');
          }
          if (column.classList.contains('prevArrow')) {
            column.getElementsByClassName('popoverBlockPrevious')[0].classList.add('show');
          }
        }
      });
      column.addEventListener('mouseout', function (event) {
          if (column.classList.contains('nextArrow')) {
            column.getElementsByClassName('popoverBlock')[0].classList.remove('show');
          }
          if (column.classList.contains('prevArrow')) {
            column.getElementsByClassName('popoverBlockPrevious')[0].classList.remove('show');
          }
      });
    }
  }
  addPopover() {
    const preview = document.getElementsByClassName('pagination-previous')[0];
    const next = document.getElementsByClassName('pagination-next')[0];
    if (preview && next) {
      if (!preview.classList.contains('prevArrow')) {
        preview.classList.add('prevArrow');
      }
      if (!next.classList.contains('nextArrow')) {
        next.classList.add('nextArrow');
      }

      this.customTooltip(preview, 'Show the previous page of results');
      this.customTooltip(next, 'Show the next page of results');
    }
  }
  addEventToButtons() {
    const preview = document.getElementsByClassName('pagination-previous')[0];
    const next = document.getElementsByClassName('pagination-next')[0];
    const that = this;
    if (preview && next) {
      preview.addEventListener('click', function (event) {
        if (!preview.classList.contains('disabled') && that.current_page) {
          that.current_page =  Number(that.current_page) - 1;
          that.onPageChange.emit(that.current_page);
        }
      });
      next.addEventListener('click', function (event) {
        if (!next.classList.contains('disabled') && that.current_page) {
          that.current_page = Number(that.current_page) + 1;
          that.onPageChange.emit(that.current_page);
        }
      });
    }
  }
  removeElement(column) {
    const col = column.getElementsByClassName('popoverBlock')[0];
    if (col) col.remove();

    const colPrev = column.getElementsByClassName('popoverBlockPrevious')[0];
    if (colPrev) colPrev.remove();
  }
  addClassPointer(column) {
    if (!column.classList.contains('pointer')) {
      column.classList.add('pointer');
    }
  }
  onPageChangeFn($event) {
    this.addPopover();
    this.onPageChange.emit($event);

  }
}
