import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProfilePage extends BasePage {
  readonly heading = this.page.getByRole('heading', { name: 'My Profile' });
  readonly name = this.textbox('Name');
  readonly phone = this.textbox('Phone');
  readonly division = this.page.getByRole('combobox', { name: 'Division' });
  readonly ward = this.page.getByRole('combobox', { name: 'Ward' });
  readonly address = this.textbox('Address');
  readonly email = this.textbox('Email');
  readonly saveButton = this.page.getByRole('button', { name: 'Save Profile' });
  readonly resetButton = this.page.getByRole('button', { name: 'Reset' });
  readonly nameError = this.page.getByTestId('profile-name-error');
  readonly emailError = this.page.getByTestId('profile-email-error');

  /** Vào qua menu avatar rồi chờ form được điền dữ liệu của tài khoản. */
  async open(): Promise<void> {
    await this.openFromMenu('Profile');
    await this.waitUntilLoaded();
  }

  async waitUntilLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
    await expect(this.email).not.toHaveValue('');
  }
}
