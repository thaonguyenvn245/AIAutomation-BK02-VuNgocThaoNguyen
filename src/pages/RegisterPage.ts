import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface RegisterForm {
  name?: string;
  phone?: string;
  division?: string;
  ward?: string;
  address?: string;
  email?: string;
  password?: string;
  confirmation?: string;
}

export class RegisterPage extends BasePage {
  readonly heading = this.page.getByRole('heading', { name: 'Sign up' });
  readonly name = this.textbox('Name');
  readonly phone = this.textbox('Phone');
  readonly division = this.page.getByRole('combobox', { name: 'Division' });
  readonly ward = this.page.getByRole('combobox', { name: 'Ward' });
  readonly address = this.textbox('Address');
  readonly email = this.textbox('Email');
  readonly password = this.textbox('Password');
  readonly confirmation = this.textbox('Password Confirmation');
  readonly submitButton = this.page.getByRole('button', { name: 'Register' });
  readonly nameError = this.page.getByTestId('register-name-error');
  readonly emailError = this.page.getByTestId('register-email-error');
  readonly passwordError = this.page.getByTestId('register-password-error');
  readonly confirmationError = this.page.getByTestId('register-password-confirmation-error');

  async goto(): Promise<void> {
    await this.page.goto('/sign-up');
    await expect(this.submitButton).toBeEnabled();
  }

  /** Chỉ điền các trường được truyền vào. */
  async fill(form: RegisterForm): Promise<void> {
    if (form.name !== undefined) await this.name.fill(form.name);
    if (form.phone !== undefined) await this.phone.fill(form.phone);
    if (form.division) await this.choose('Division', form.division);
    if (form.ward) await this.choose('Ward', form.ward);
    if (form.address !== undefined) await this.address.fill(form.address);
    if (form.email !== undefined) await this.email.fill(form.email);
    if (form.password !== undefined) await this.password.fill(form.password);
    if (form.confirmation !== undefined) await this.confirmation.fill(form.confirmation);
  }

  async register(form: RegisterForm): Promise<void> {
    await this.fill(form);
    await this.submitButton.click();
  }
}
