import { ProfilePage } from './ProfilePage';

/** Web không có trang đổi mật khẩu riêng: đây là nhóm ô mật khẩu trong My Profile. */
export class ChangePasswordPage extends ProfilePage {
  readonly oldPassword = this.textbox('Old Password');
  readonly newPassword = this.textbox('Password');
  readonly confirmation = this.textbox('Password Confirmation');
  readonly oldPasswordError = this.page.getByTestId('profile-old-password-error');
  readonly confirmationError = this.page.getByTestId('profile-password-confirmation-error');

  async change(oldPassword: string, newPassword: string, confirmation: string = newPassword): Promise<void> {
    await this.type(this.oldPassword, oldPassword, { name: 'ô "Old Password"', secret: true });
    await this.type(this.newPassword, newPassword, { name: 'ô "Password"', secret: true });
    await this.type(this.confirmation, confirmation, { name: 'ô "Password Confirmation"', secret: true });
    await this.save();
  }

  /** Chỉ sửa ô Old Password rồi lưu lại, giữ nguyên hai ô còn lại. */
  async retryWithOldPassword(oldPassword: string): Promise<void> {
    await this.type(this.oldPassword, oldPassword, { name: 'ô "Old Password"', secret: true });
    await this.save();
  }
}
