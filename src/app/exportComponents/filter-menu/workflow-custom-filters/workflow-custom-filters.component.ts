import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { StatusesData } from '../../../@core/data/statuses';
import { Subscription } from 'rxjs';
@Component({
  standalone: false,
  selector: 'ngx-workflow-custom-filters',
  templateUrl: './workflow-custom-filters.component.html',
  styleUrls: ['./workflow-custom-filters.component.scss'],
})
export class WorkflowCustomFilterComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() type: string =  'filters';
  @Input() workflow: { id: number; name: string; attached_to: string } = null;
  @Output() customFilters: EventEmitter<any> = new EventEmitter<any>();
  statusFilter: number[] = [0, 1, 2]; // Default to include 'To Do', 'Working', and 'Stuck'
  includeTodoText: boolean = false;
  constructor(
    private _statusesService: StatusesData,
  ) {}

  ngOnInit(): void {
    this.subscriptions$.add(
      this._statusesService.statusList.subscribe(statuses => {
        if (statuses.some(status => status.name === 'To Do')) {
          this.includeTodoText = true; // Set to true if 'To Do' is present
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  applyFilters(type: string) {
    switch (type) {
      case 'status':
        this.getStatusFilter();
        break;
      case 'clear':
        this.customFilters.emit({ type: 'clear', value: null });
        break;
      default:
    }
  }

  private getStatusFilter() {
    //if status contains To Do update checkbox
    this.subscriptions$.add(
      this._statusesService.statusList.subscribe(statuses => {
        if (statuses) {
          const hasToDo = statuses.some(status => status.name === 'To Do');
          const hasZero = this.statusFilter.includes(0);
          if (hasToDo && !hasZero) {
            this.statusFilter.push(0); // Add 0 if 'To Do' is present and not already in the array
          } else if (!hasToDo && hasZero) {
            this.statusFilter = this.statusFilter.filter(code => code !== 0); // Remove 0 if 'To Do' is not present
          }
        }
        this.customFilters.emit({ type: 'status', value: this.statusFilter });
      }),
    );
  }
}
