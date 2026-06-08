import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AttachFileService } from '../../@core/mock/attach-file.service';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-downloads',
  templateUrl: './downloads.component.html',
  styleUrls: ['./downloads.component.scss'],
})
export class DownloadsComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private attachFileService: AttachFileService,
  ) {}

  ngOnInit(): void {
    this.subscriptions$.add(
      this.activatedRoute.queryParams.subscribe(params => {
        this.checkParams(params);
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  checkParams(params) {
    if (params?.url) {
      this.attachFileService.downloadFromBackend(decodeURIComponent(params.url), 'pages/dashboard');
    } else {
      this.router.navigate(['pages/dashboard']);
    }
  }
}
