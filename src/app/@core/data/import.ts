import { BehaviorSubject, Observable, Subject } from 'rxjs';

export abstract class ImportData {
  abstract arImportedAtValue: string;

  abstract arImportedAt: BehaviorSubject<string>;

  abstract getImports(): Promise<string>;
}
