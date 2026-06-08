import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SettingResponse, SettingsData } from '../../../@core/data/settings';
import { NbToastrService } from '@nebular/theme';
import { StorageService } from '../../../@core/utils/storage.service';
import { ArDetailsService } from '../../../@core/mock/ar-details.service';
import { ARAgingStorageEnum } from '../../../@core/data/ar-details';

@Component({
  standalone: false,
  selector: 'ngx-inbox-sort',
  templateUrl: './inbox-sort.component.html',
  styleUrls: ['./inbox-sort.component.scss'],
})
export class InboxSortComponent implements OnInit {
  @Input() settingHeader: 'setting' | 'inbox' | 'arAging';
  @Output() onInboxSort: EventEmitter<number> = new EventEmitter();
  @Output() onRouter: EventEmitter<number> = new EventEmitter();

  constructor(
    private settings: SettingsData,
    private toastrService: NbToastrService,
    private arDetailsService: ArDetailsService,
  ) {}

  inboxSettings: Array<SettingResponse>;
  arSortingSetting: Array<SettingResponse>;
  arAgingNoteCounterSetting: Array<SettingResponse>;
  arAgingBucketColorSetting: Array<SettingResponse>;

  ngOnInit(): void {
    this.getSortSettings();
  }

  onToggle(id, result) {
    result = result ? 1 : 0;
    if (this.settingHeader && this.settingHeader === 'setting') {
      this.settings.updateSettings(id, { state: JSON.stringify(result) }).then(data => {
        this.getSortSettings();
        this.toastrService.show('', data['message'], { duration: 2000, status: 'success' });
      });
    } else {
      if (this.settingHeader === 'inbox') {
        this.inboxSettings.forEach(item => {
          if (result) {
            item.state = item.id === id ? JSON.stringify(result) : '0';
            if (item.id === id) {
              this.onInboxSort.emit(id);
            }
          } else {
            if (item.id !== id) {
              this.onInboxSort.emit(item.id);
            }
            item.state = item.id === id ? '0' : '1';
          }
        });
        StorageService.setItem('inboxSortId', JSON.stringify(this.inboxSettings));
        this.getSortSettings();
      }
      if (this.settingHeader === 'arAging') {
        this.arSortingSetting.forEach(item => {
          if (result) {
            item.state = item.id === id ? JSON.stringify(result) : '0';
            if (item.id === id) {
              this.onInboxSort.emit(id);
            }
          } else {
            if (item.id !== id) {
              this.onInboxSort.emit(item.id);
            }
            item.state = item.id === id ? '0' : '1';
          }
        });
        this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.SORT_ID, this.arSortingSetting);
        this.getSortSettings();
      }
    }
  }

  getSortSettings() {
    if (this.settingHeader === 'inbox' && this.inboxSettings) {
      this.StorageServiceSortData('inboxSortId');
      return;
    }
    if (this.settingHeader === 'arAging' && this.arSortingSetting) {
      this.StorageServiceSortData('arAgingSortId');
      return;
    }
    this.settings.getSettings().then(res => {
      res = this.changeResidentToPatients(res);
      this.inboxSettings = res.filter(i => i.category_name === 'inbox-sorting');
      this.arSortingSetting = res.filter(i => i.category_name === 'ar-aging-sorting');
      this.arAgingNoteCounterSetting = res.filter(i => i.category_name === 'ar-aging-note-counter');
      this.arAgingBucketColorSetting = res.filter(i => i.category_name === 'ar-aging-bucket-color');
      if (this.settingHeader && this.settingHeader === 'setting') {
      } else {
        this.StorageServiceSortData(this.settingHeader === 'inbox' ? 'inboxSortId' : 'arAgingSortId');
      }
    });
  }

  StorageServiceSortData(sorting: 'inboxSortId' | 'arAgingSortId') {
    const savedValue: string = StorageService.getItem(sorting);
    if (savedValue) {
      switch (sorting) {
        case 'inboxSortId':
          this.inboxSettings = JSON.parse(savedValue);
          break;
        case 'arAgingSortId':
          this.arSortingSetting = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.SORT_ID);
          break;
      }
    }
  }

  changeResidentToPatients(res) {
    res.forEach(item => {
      item.name = item.name.replaceAll('Resident', 'Patient');
      item.name = item.name.replaceAll('resident', 'patient');
      item.detail = item.detail.replaceAll('Resident', 'Patient');
      item.detail = item.detail.replaceAll('resident', 'patient');
    });
    return res;
  }
}
