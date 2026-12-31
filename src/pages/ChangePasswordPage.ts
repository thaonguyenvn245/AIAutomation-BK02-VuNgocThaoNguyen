import { ProfilePage } from './ProfilePage';

/** Web không có trang đổi mật khẩu riêng: đây là nhóm ô mật khẩu trong My Profile. */
export class ChangePasswordPage extends ProfilePage {
  readonly oldPassword = this.textbox('Old Password');
  readonly newPassword = this.textbox('Password');
  readonly confirmation = this.textbox('Password Confirmation');
  readonly oldPasswordError = this.page.getByTestId('profile-old-password-error');
  readonly confirmationError = this.page.getByTestId('profile-password-confirmation-error');

  async change(oldPassword: string, newPassword: string, confirmation: string = newPassword): Promise<void> {
    await this.oldPassword.fill(oldPassword);
    await this.newPassword.fill(newPassword);
    await this.confirmation.fill(confirmation);
    await this.saveButton.click();
  }
}
