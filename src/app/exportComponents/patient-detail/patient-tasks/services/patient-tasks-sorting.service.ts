import { Injectable, Injector } from '@angular/core';
import { SettingResponse, SettingsData } from '../../../../@core/data/settings';
import { StorageService } from '../../../../@core/utils/storage.service';

@Injectable({
  providedIn: 'root',
})
export class InboxSortingService {
  settings: SettingsData;
  constructor(injector: Injector) {
    this.settings = injector.get(SettingsData);
  }
  async getInboxSorting() {
    return await new Promise<Promise<any>>(resolve => {
      /* Because sometimes it fail to load
       *  right sort Id due to multiple tabs
       *  so we can simply load from settings to avoid that issue
       */
      resolve(
        this.settings.getSettings('inbox-sorting').then(result => {
          if (result) {
            const sortOptions = result.filter(i => i.category_name === 'inbox-sorting');
            StorageService.setItem('inboxSortId', JSON.stringify(sortOptions));
            return sortOptions;
          }
        }),
      );
    });
  }

  getInboxSortingData() {
    if (StorageService.getItem('inboxSortId')) {
      const parseData: Array<SettingResponse> = JSON.parse(StorageService.getItem('inboxSortId'));
      return parseData.find(i => i.state === '1').id;
    }
    return null;
  }
}
