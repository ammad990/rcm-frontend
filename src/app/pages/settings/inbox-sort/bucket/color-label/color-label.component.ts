import {Component, Input, OnChanges, OnInit, SimpleChanges} from '@angular/core';
import {SettingResponse, SettingsData} from '../../../../../@core/data/settings';
import {NbToastrService} from '@nebular/theme';

@Component({
  standalone: false,
  selector: 'ngx-setting-color-label',
  templateUrl: './color-label.component.html',
  styleUrls: ['./color-label.component.scss'],
})
export class ColorLabelComponent implements OnInit, OnChanges {
  @Input() setting: Array<SettingResponse>;
  public state1: boolean = false;
  public state2: boolean = false;
  public isChange: boolean = false;

  constructor(private settingData: SettingsData, private toastrService: NbToastrService) {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.setting) {
      this.setting.forEach((element) => {
        if (element.code == 8 && element.state === '1') this.state1 = true;
        if (element.code == 9 && element.state === '1') this.state2 = true;
      });
    }
  }

  ngOnInit(): void {
  }

  public switchChange(value: boolean, state: string) {
    this.isChange = true;
    if (this.state1 && this.state2) {
      if (state === 'state1') {
        this.state2 = false;
      }

      if (state === 'state2') {
        this.state1 = false;
      }
    }
  }

  public btnSaveNoteCounter() {
    const settingIds = this.setting.map(el => el.id);
    const settingValues = [this.state1, this.state2];

    const associativeArray = [];

    for (let i = 0; i < settingIds.length; i++) {
      associativeArray.push({
        setting_id: settingIds[i],
        state: settingValues[i] ?? false,
      });
    }

    this.settingData.updateMultipleSettings({
      'data': associativeArray,
    }).then(res => {
      this.toastrService.show('', res['message'], {duration: 2000, status: 'success'});
    }).finally(() => {
      this.isChange = false;
    });
  }

}
