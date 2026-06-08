import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommentsAllowed, FacilitiesData } from '../../../@core/data/facilitie';
import { NbToastrService } from '@nebular/theme';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-comments',
  templateUrl: './comments.component.html',
  styleUrls: ['./comments.component.scss'],
})
export class CommentsComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  facilitiesList: CommentsAllowed[];
  newFacilityList: CommentsAllowed[] = [];
  buttonSubmit: boolean;
  constructor(
    private facilityService: FacilitiesData,
    private toastrService: NbToastrService,
  ) {}

  ngOnInit(): void {
    this.subscriptions$.add(
      this.facilityService.getFacilities().subscribe(facilities => {
        this.facilitiesList = facilities;
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  onCommentsSave() {
    this.buttonSubmit = true;
    let url = '?';
    this.newFacilityList.forEach((item, index) => {
      url += `data[${index}][id]=${item.id}&data[${index}][comments_allowed]=${item.comments_allowed}&`;
    });
    // Intentionally not capturing subscription:
    // mutating HTTP request must run to completion; do not cancel on component destroy
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.facilityService.commentAllowed(url).subscribe(
      data => {
        this.facilitiesList = data;
        this.buttonSubmit = false;
        this.toastrService.show('', 'Comment allowed update successful!', { duration: 2000, status: 'success' });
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
  onCommentChange($event, id) {
    if (this.newFacilityList.some(i => i.id === id)) {
      this.newFacilityList.find(i => i.id === id).comments_allowed = $event ? 1 : 0;
    } else {
      const newData = { ...this.facilitiesList.find(i => i.id === id) };
      newData.comments_allowed = $event ? 1 : 0;
      this.newFacilityList.push(newData);
    }
  }
}
