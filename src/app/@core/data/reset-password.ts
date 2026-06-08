export interface ResetPassword {
  password: string;
  password_confirmation: string;
  token: string;
  email: string;
}
export abstract class ResetPasswordData {

  abstract sendResetPassword(data: ResetPassword): Promise<any>;
}
