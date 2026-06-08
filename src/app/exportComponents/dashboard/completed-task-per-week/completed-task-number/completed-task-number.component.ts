import {Component, Input, OnInit} from '@angular/core';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-completed-task-number',
  templateUrl: './completed-task-number.component.html',
  styleUrls: ['./completed-task-number.component.scss'],
})
export class CompletedTaskNumberComponent implements OnInit {
  value: string;
  rowData: any;
  constructor() { }
  background: string = '#ffffff';

  static componentInit(instance: CompletedTaskNumberComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  ngOnInit(): void {
    this.setBackground();
  }
  setBackground() {
    const maxValue = this.rowData.max_count;
    const persent = (Number(this.value) / maxValue) * 100;
    if (persent <= 10) {
      this.background = '#F07526';
      return;
    }
    if (persent < 20) {
      this.background = '#F28A48';
      return;
    }
    if (persent < 30) {
      this.background = '#F59B62';
      return;
    }
    if (persent < 40) {
      this.background = '#FAC567';
      return;
    }
    if (persent < 50) {
      this.background = '#E8E16B';
      return;
    }
    if (persent < 60) {
      this.background = '#E7E06B';
      return;
    }
    if (persent < 70) {
      this.background = '#D0DA6A';
      return;
    }
    if (persent < 80) {
      this.background = '#9ACA68';
      return;
    }
    if (persent < 90) {
      this.background = '#84C366';
      return;
    }
    if (persent <= 100) {
      this.background = '#5FB566';
      return;
    }
  }
}
