import { Injectable } from '@angular/core';
import {BehaviorSubject, Subject} from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ChoiceDateFilterService {

  public onChangeDate: Subject<any> = new Subject<any>();
  constructor() { }
}
