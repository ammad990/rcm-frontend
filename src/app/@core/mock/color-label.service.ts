import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ColorObject, ColorPaletteObject } from '../../exportComponents/color-label/model';
import { Observable, Subject } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { StorageService } from '../../@core/utils/storage.service';
import { CommonFunctions } from '../data/common';
@Injectable({
  providedIn: 'root',
})
export class ColorLabelService {
  private baseUrl: string = window['env'].baseUrl;
  public colorLabelUpdate: Subject<any> = new Subject<any>();
  public colorPalette: Array<Array<ColorPaletteObject>> = [
    [
      {
        hex_color: '#980000',
        used: false,
        label: null,
      },
      {
        hex_color: '#ff0000',
        used: false,
        label: null,
      },
      {
        hex_color: '#ff9900',
        used: false,
        label: null,
      },
      {
        hex_color: '#ffff00',
        used: false,
        label: null,
      },
      {
        hex_color: '#00ff00',
        used: false,
        label: null,
      },
      {
        hex_color: '#00ffff',
        used: false,
        label: null,
      },
      {
        hex_color: '#4a86e8',
        used: false,
        label: null,
      },
      {
        hex_color: '#0000ff',
        used: false,
        label: null,
      },
      {
        hex_color: '#9900ff',
        used: false,
        label: null,
      },
      {
        hex_color: '#ff00ff',
        used: false,
        label: null,
      },
    ],
    [
      {
        hex_color: '#E6B8AF',
        used: false,
        label: null,
      },
      {
        hex_color: '#f4cccc',
        used: false,
        label: null,
      },
      {
        hex_color: '#fce5cd',
        used: false,
        label: null,
      },
      {
        hex_color: '#ffecb4',
        used: false,
        label: null,
      },
      {
        hex_color: '#d9ead3',
        used: false,
        label: null,
      },
      {
        hex_color: '#d0e0e3',
        used: false,
        label: null,
      },
      {
        hex_color: '#c9daf8',
        used: false,
        label: null,
      },
      {
        hex_color: '#CFE2F3',
        used: false,
        label: null,
      },
      {
        hex_color: '#d9d2e9',
        used: false,
        label: null,
      },
      {
        hex_color: '#ead1dc',
        used: false,
        label: null,
      },
    ],
    [
      {
        hex_color: '#dd7e6b',
        used: false,
        label: null,
      },
      {
        hex_color: '#fea8a8',
        used: false,
        label: null,
      },
      {
        hex_color: '#f9cb9c',
        used: false,
        label: null,
      },
      {
        hex_color: '#ffe683',
        used: false,
        label: null,
      },
      {
        hex_color: '#b6d7a8',
        used: false,
        label: null,
      },
      {
        hex_color: '#a2c4c9',
        used: false,
        label: null,
      },
      {
        hex_color: '#a4c2f4',
        used: false,
        label: null,
      },
      {
        hex_color: '#75ccff',
        used: false,
        label: null,
      },
      {
        hex_color: '#b4a7d6',
        used: false,
        label: null,
      },
      {
        hex_color: '#d5a6bd',
        used: false,
        label: null,
      },
    ],
    [
      {
        hex_color: '#cc4125',
        used: false,
        label: null,
      },
      {
        hex_color: '#e96d81',
        used: false,
        label: null,
      },
      {
        hex_color: '#f6b26b',
        used: false,
        label: null,
      },
      {
        hex_color: '#facc15',
        used: false,
        label: null,
      },
      {
        hex_color: '#a1d434',
        used: false,
        label: null,
      },
      {
        hex_color: '#76a5af',
        used: false,
        label: null,
      },
      {
        hex_color: '#6d9eeb',
        used: false,
        label: null,
      },
      {
        hex_color: '#6aa8e7',
        used: false,
        label: null,
      },
      {
        hex_color: '#8e7cc3',
        used: false,
        label: null,
      },
      {
        hex_color: '#c27ba0',
        used: false,
        label: null,
      },
    ],
    [
      {
        hex_color: '#a61c00',
        used: false,
        label: null,
      },
      {
        hex_color: '#c43056',
        used: false,
        label: null,
      },
      {
        hex_color: '#f7ab3e',
        used: false,
        label: null,
      },
      {
        hex_color: '#f1c232',
        used: false,
        label: null,
      },
      {
        hex_color: '#5ec159',
        used: false,
        label: null,
      },
      {
        hex_color: '#44818e',
        used: false,
        label: null,
      },
      {
        hex_color: '#3c78d8',
        used: false,
        label: null,
      },
      {
        hex_color: '#276fd8',
        used: false,
        label: null,
      },
      {
        hex_color: '#674ea7',
        used: false,
        label: null,
      },
      {
        hex_color: '#a64d79',
        used: false,
        label: null,
      },
    ],
    [
      {
        hex_color: '#85200d',
        used: false,
        label: null,
      },
      {
        hex_color: '#990000',
        used: false,
        label: null,
      },
      {
        hex_color: '#b45f06',
        used: false,
        label: null,
      },
      {
        hex_color: '#bf9000',
        used: false,
        label: null,
      },
      {
        hex_color: '#35915f',
        used: false,
        label: null,
      },
      {
        hex_color: '#14505c',
        used: false,
        label: null,
      },
      {
        hex_color: '#1155cc',
        used: false,
        label: null,
      },
      {
        hex_color: '#0b5394',
        used: false,
        label: null,
      },
      {
        hex_color: '#361c75',
        used: false,
        label: null,
      },
      {
        hex_color: '#741c47',
        used: false,
        label: null,
      },
    ],
    [
      {
        hex_color: '#5b0f00',
        used: false,
        label: null,
      },
      {
        hex_color: '#660000',
        used: false,
        label: null,
      },
      {
        hex_color: '#783f04',
        used: false,
        label: null,
      },
      {
        hex_color: '#7f6000',
        used: false,
        label: null,
      },
      {
        hex_color: '#274E14',
        used: false,
        label: null,
      },
      {
        hex_color: '#0d343d',
        used: false,
        label: null,
      },
      {
        hex_color: '#1c4487',
        used: false,
        label: null,
      },
      {
        hex_color: '#073763',
        used: false,
        label: null,
      },
      {
        hex_color: '#20124d',
        used: false,
        label: null,
      },
      {
        hex_color: '#4c1130',
        used: false,
        label: null,
      },
    ],
    [
      {
        hex_color: '#000000',
        used: false,
        label: null,
      },
      {
        hex_color: '#434343',
        used: false,
        label: null,
      },
      {
        hex_color: '#666666',
        used: false,
        label: null,
      },
      {
        hex_color: '#999999',
        used: false,
        label: null,
      },
      {
        hex_color: '#b7b7b7',
        used: false,
        label: null,
      },
      {
        hex_color: '#cccccc',
        used: false,
        label: null,
      },
      {
        hex_color: '#d9d9d9',
        used: false,
        label: null,
      },
      {
        hex_color: '#efefef',
        used: false,
        label: null,
      },
      {
        hex_color: '#f3f3f3',
        used: false,
        label: null,
      },
    ],
  ];

  private colorLabelList: any;

  constructor(
    private httpService: HttpClient,
    private commonFunctions: CommonFunctions,
  ) {}
  private colorObj: Observable<ColorObject[]>;

  getColors(): Observable<ColorObject[]> {
    const currentUrl = this.commonFunctions.getLastPage();
    if (currentUrl && currentUrl.includes('residents;id')) {
      if (!this.colorObj) {
        this.colorObj = this.httpService.get<ColorObject[]>(`${this.baseUrl}color-label`).pipe(
          map(colors => {
            const extraElement: ColorObject = { id: 0, label: 'No Color', hex_color: '#ffffff', readonly: true };
            return [...colors, extraElement];
          }),
          shareReplay(1),
        );
      }
      return this.colorObj;
    } else {
      return this.httpService.get<ColorObject[]>(`${this.baseUrl}color-label`).pipe(
        map(colors => {
          const extraElement: ColorObject = { id: 0, label: 'No Color', hex_color: '#ffffff', readonly: true };
          return [...colors, extraElement];
        }),
      );
    }
  }

  saveColorLabel(colorLabel: ColorObject) {
    return this.httpService.post<ColorObject>(`${this.baseUrl}color-label`, colorLabel);
  }

  updateColorLabel(colorLabel: ColorObject) {
    return this.httpService.put(`${this.baseUrl}color-label/${colorLabel.id}`, colorLabel);
  }

  deleteColorLabel(colorLabel: ColorObject) {
    return this.httpService.delete(`${this.baseUrl}color-label/${colorLabel.id}`);
  }

  reorderColorLabel(data: Array<ColorObject>) {
    const filteredData = data.filter(item => item.id !== 0);
    return this.httpService.post<ColorObject>(`${this.baseUrl}color-reorder`, {
      colors: filteredData,
    });
  }

  setLocalColorLabelList(colorLabel: Array<ColorObject>) {
    this.colorLabelList = colorLabel;
  }

  getLocalColorLabelList() {
    return this.colorLabelList;
  }

  hexIsDask(color: string): boolean {
    if (color != null) {
      const hex = color.replace('#', '');
      const c_r = parseInt(hex.substring(0, 0 + 2), 16);
      const c_g = parseInt(hex.substring(2, 2 + 2), 16);
      const c_b = parseInt(hex.substring(4, 4 + 2), 16);
      const brightness = (c_r * 299 + c_g * 587 + c_b * 114) / 1000;
      return brightness < 155;
    }
    return false;
  }
  getEditColorPermission() {
    const originalPermissions = this.commonFunctions.getUserPermissions();
    if (originalPermissions) {
      const permissions = JSON.parse(JSON.stringify(originalPermissions));
      const allowed = this.commonFunctions.getAllowedKey(
      ['edit_color_label'],
      permissions
    );
      if (allowed === 'edit_color_label') {
        return true;
      }
    }
    return false;
  }
}
