import {Injectable} from '@angular/core';
import {Subject} from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CustomFilterService {
  public customFilterDelete: Subject<any> = new Subject<any>();
  public customFilterUpdate: Subject<any> = new Subject<any>();
}
