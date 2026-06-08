export abstract class Notification {
  abstract countNotifications(): Promise<any>;
  abstract updateNotifications(): void;
  abstract getNotifications(filters): Promise<any>;
  abstract toggleNotification(notification, read): Promise<any>;
  abstract readNotifications(filters): Promise<any>;
}
