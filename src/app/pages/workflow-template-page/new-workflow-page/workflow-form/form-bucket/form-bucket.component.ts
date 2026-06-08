import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { SlugOptionCard } from '../../card-list/card-list.types';
import { Router } from '@angular/router';
import { CommonFunctionsService } from './../../../../../@core/mock/common-functions.service';
@Component({
  standalone: false,
  selector: 'ngx-form-bucket',
  templateUrl: './form-bucket.component.html',
  styleUrls: ['./form-bucket.component.scss'],
})
export class FormBucketComponent implements OnInit {

  public bucketsSelecteds: string[] = [];
  @Output() onNextStep = new EventEmitter<SlugOptionCard>();
  @Output() selectBucketOption: EventEmitter<any> = new EventEmitter<any>();
  is24BucketCompany = this.CommonFunctions.is24BucketCompany();
  section_start = 0;
  section_1 = 7;
  section_2 = 14;
  section_3 = 21;
  section_4 = 25;
  buckets = [];
  selectAll: boolean = false;
  constructor(private router: Router, private CommonFunctions: CommonFunctionsService) { }

  ngOnInit(): void {
    this.buckets = this.CommonFunctions.getAllBuckets();
    if (!this.is24BucketCompany) {
      this.buckets = this.buckets.slice(0, 13);
    }
  }
  selectBucket(event, value) {
    if (event) {
      this.bucketsSelecteds.push(value);
      if (this.bucketsSelecteds.length == this.buckets.length) {
        this.selectAll = true;
      }
    } else {
      this.selectAll = event;
      const indexDeleted = this.bucketsSelecteds.indexOf(value);
      this.bucketsSelecteds.splice(indexDeleted, 1);
    }
    this.selectBucketOption.emit(this.bucketsSelecteds);
  }
  nextStep() {
    this.onNextStep.emit('bucket');
  }
  allBuckets(event) {
    this.bucketsSelecteds = [];
    this.selectAll = event;
    this.buckets.forEach(bucket => {
      this.selectBucket(event, bucket);
    });
  }
  getBucketLabel(bucket, current: boolean = false): string {
    if (bucket === 'current') {
      return '';
    } else if (this.is24BucketCompany && bucket === 690) {
      return '+';
    } else if (!this.is24BucketCompany && bucket === 360) {
      return '+';
    } else {
      return 'DAY';
    }
  }
}
