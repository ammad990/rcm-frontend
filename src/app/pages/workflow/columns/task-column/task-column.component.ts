import { Component, Input, OnInit } from '@angular/core';

@Component({
  standalone: false,
  selector: 'ngx-task-column',
  templateUrl: './task-column.component.html',
  styleUrls: ['./task-column.component.scss'],
})
export class TaskColumnComponent implements OnInit {
  @Input() tasks = {};
  @Input() target: any = [];
  @Input() index: string;
  @Input() key: number;

  public currentTask: any;
  public totalTasks: object[] = [];
  public title: string = '';

  constructor() {}

  ngOnInit(): void {
    this.currentTask = Object.values(this.tasks).find(i => i['order'] === parseInt(this.index, 10));

    if (this.currentTask?.description) {
      this.currentTask.description = this.currentTask.description.replace(/\bresident\b/g, 'patient');
    }

    this.totalTasks = Object.values(this.tasks);
    this.title = `Task ${this.index} of ${this.totalTasks.length}`;
  }
}
