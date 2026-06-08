import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UserColorService {

  constructor() { }
  getFirstLetters(str): string {
    const firstLetters = str
      .split(' ')
      .map(word => word[0])
      .join('');
    return firstLetters;
  }

  getHashByUser(user) {
    const hashString = user?.first_name + user?.last_name + user?.id;
    let hash = 0;
    if (hashString.length === 0) {
      return hash.toString().padStart(6, '0');
    }
    for (let i = 0; i < hashString.length; i++) {
      const char = hashString.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return this.stringToHslColor(hashString, 80, 50);
  }


  nameToColor(name: string) {
    return this.stringToHslColor(name, 20, 60);
  }

  stringToHslColor(str, s, l) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = hash % 360;
    return 'hsl(' + h + ', ' + s + '%, ' + l + '%)';
  }

  nameToColor_1(name) {
    const n: string[] = 'abcdefghijklmnopqrstuvwxyz'.split('');
    const r = name.toLowerCase().split('')
      .map((e) => n.indexOf(e)).join('');
    const l = parseFloat( '0.' + (Number(r) * Number(r) * 1000).toString().replace(/^0/, ''));
    return '#' + Math.floor(l * 16777215).toString(16);
  }
}
