import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  standalone: false,
  selector: 'ngx-one-time-task',
  templateUrl: './one-time-task.component.html',
  styleUrls: ['./one-time-task.component.scss'],
})
export class OneTimeTaskColumnTitleComponent implements OnInit {
  @Input() toText: string = '';

  constructor(private router: Router) {}

  ngOnInit(): void {}

  navigateTo(workflow: string) {
    this.router.navigate([workflow]);
  }
}
