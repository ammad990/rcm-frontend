import { Injectable } from '@angular/core';

@Injectable()
export class StorageService {
  public auth_token_key = 'auth_app_token';

  static get isSessionTab(): boolean {
    return !!sessionStorage.getItem('auth_app_token');
  }

  static getAuthToken() {
    return this.getItem('auth_app_token');
  }

  static setAuthToken(token, isTab = true) {
    if (isTab) sessionStorage.setItem('auth_app_token', token);
    else localStorage.setItem('auth_app_token', token);
  }

  static getItem(key, isMainStorage = false): any {
    // if isMainStorage is set, we get the data from the local storage even if we are on a tab session
    if (isMainStorage) {
      return localStorage.getItem(key);
    }

    if (this.isSessionTab) {
      return sessionStorage.getItem(key);
    } else {
      return localStorage.getItem(key);
    }
  }

  static setItem(key: string, value: string, isMainStorage = false) {
    // if isMainStorage, we persist the data in the local storage even if we are on the tab session
    if (isMainStorage) {
      return localStorage.setItem(key, value);
    }

    if (this.isSessionTab) {
      return sessionStorage.setItem(key, value);
    } else {
      return localStorage.setItem(key, value);
    }
  }

  static removeItem(key: string, isMainStorage = false) {
    if (isMainStorage) {
      return localStorage.removeItem(key);
    }
    return this.isSessionTab ? sessionStorage.removeItem(key) : localStorage.removeItem(key);
  }

  static storeUserData(data) {
    const userData = {
      id: data.id,
      first_name: data.first_name,
      last_name: data.last_name,
      roles: data.roles,
      positions: data.positions,
      template_editor: data.workflow_templates_editor,
      main_tasks_admin: data.main_tasks_admin,
      trigger_workflow_balance: data.trigger_workflow_balance,
      inbox_bulk_delete: data.inbox_bulk_delete,
      company: data.company,
      child_users_companies: data.child_users_companies,
      parent_users_companies: data.parent_users_companies,
      email: data.email,
      statistics_subscription: data.statistics_subscription,
      parent_emails: data.parent_emails,
      can_edit_color: data.can_edit_color,
    };
    StorageService.setItem('ARP-user', JSON.stringify(userData));
  }

  static save24BucketCompanies(data?: any) {
    if (!data) {
      data = JSON.parse(StorageService.getItem('ARP-user'));
    }
    const childCompanies = data?.child_users_companies
      .filter(company => company.is_24_buckets)
      .map(company => company.external_id);

    const parentCompanies = data?.parent_users_companies
      .filter(company => company.is_24_buckets)
      .map(company => company.external_id);

    const companies = [...new Set([...childCompanies, ...parentCompanies])];
    StorageService.setItem('ARP-24BucketCompanies', JSON.stringify(companies));
    return companies;
  }

  static getStorageDataByKey(key: string, userId: string, companyId: string, isMainStorage = true) {
    let storageData = StorageService.getItem(key, isMainStorage);
    storageData = JSON.parse(storageData);
    if (!storageData) {
      return null;
    }
    return storageData.find(item => item.userId === userId && item.companyId === companyId) ?? null;
  }

  static setStorageDataByKey(key: string, data: any, userId: string, companyId: string, isMainStorage = true) {
    let storageData = StorageService.getItem(key, isMainStorage);
    storageData = JSON.parse(storageData) || [];
    const index = storageData.findIndex(item => item.userId === userId && item.companyId === companyId);
    if (index !== -1) {
      storageData[index] = data;
    } else {
      storageData.push(data);
    }
    StorageService.setItem(key, JSON.stringify(storageData), isMainStorage);
  }

  static removeStorageDataByKey(key: string, userId: string, companyId: string, isMainStorage = true) {
    let storageData = StorageService.getItem(key, isMainStorage);
    storageData = JSON.parse(storageData) || [];
    const index = storageData.findIndex(item => item.userId === userId && item.companyId === companyId);
    if (index !== -1) {
      storageData.splice(index, 1);
      StorageService.setItem(key, JSON.stringify(storageData), isMainStorage);
    }
  }
}
