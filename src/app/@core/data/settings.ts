export interface SettingResponse {
  category_name: string;
  detail: string;
  id: number;
  name: string;
  state: string;
  updated_at: string;
  user_id: number;
  code ?: number;
}

export abstract class SettingsData {
  abstract getSettings(setting?): Promise<Array<SettingResponse>>;
  abstract updateSettings(name: string, params: any): Promise<any>;
  abstract updateMultipleSettings(data: any): Promise<any>;
}
