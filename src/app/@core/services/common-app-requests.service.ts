import { Injectable } from '@angular/core';
import {CommonRequest} from '../data/common-request';
import {catchError, map} from 'rxjs/operators';
import {throwError} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {HttpHelperService} from '../mock/http-helper.service';
import {ArDetails} from '../data/ar-details';
import {WorkflowService} from '../mock/workflow.service';

@Injectable({
  providedIn: 'root',
})
export class CommonAppRequestsService extends CommonRequest {
  baseUrl = window['env'].baseUrl;
  constructor(
    private httpClient: HttpClient,
    private httpHelper: HttpHelperService,
    private arDetails: ArDetails,
    private workflowsService: WorkflowService,
    ) { super(); }

  mainTaskAdmin () {
    return this.httpClient.get(this.baseUrl + 'user/main-tasks-admin').pipe(
      map((res) => res['data'] ),
      catchError((err) => throwError(this.httpHelper.errorHandler(err))),
    ).toPromise();
  }
  payerTypes(): void {
    this.arDetails.arPerPayer().then(res => {
      this.arDetails.payerList.next(res);
    });
  }
  getWorkflowsNames() {
    this.workflowsService.getWorkflowNames(false, 0).then(res => {
      this.workflowsService.allWorkflowsNames.next(res);
    } );
  }

}
