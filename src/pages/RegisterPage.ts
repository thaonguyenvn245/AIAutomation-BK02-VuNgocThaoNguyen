import type { TestUser } from '../api/models/user.model';
import { BasePage } from './BasePage';

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmation: string;
  phone?: string;
  division?: string;
  ward?: string;
  address?: string;
}

export class RegisterPage extends BasePage {
  readonly heading = this.page.getByRole('heading', { name: 'Sign up' });
  readonly signInLink = this.page.getByRole('link', { name: 'Sign in' });
  readonly name = this.textbox('Name');
  readonly phone = this.textbox('Phone');
  readonly division = this.combobox('Division');
  readonly ward = this.combobox('Ward');
  readonly address = this.textbox('Address');
  readonly email = this.textbox('Email');
  readonly password = this.textbox('Password');
  readonly confirmation = this.textbox('Password Confirmation');
  readonly submitButton = this.page.getByRole('button', { name: 'Register' });
  readonly nameError = this.page.getByTestId('register-name-error');
  readonly emailError = this.page.getByTestId('register-email-error');
  readonly passwordError = this.page.getByTestId('register-password-error');
  readonly confirmationError = this.page.getByTestId('register-password-confirmation-error');

  /** Form chỉ có các ô bắt buộc. */
  static requiredForm({ name, email, password }: TestUser): RegisterForm {
    return { name, email, password, confirmation: password };
  }

  divisionOption(name: string | RegExp) {
    return this.page.getByRole('option', typeof name === 'string' ? { name, exact: true } : { name });
  }

  async open(): Promise<void> {
    await this.navigate('/sign-up');
    await this.submitButton.waitFor();
  }

  async fill(form: RegisterForm): Promise<void> {
    await this.type(this.name, form.name, { name: 'ô "Name"' });
    if (form.phone) await this.type(this.phone, form.phone, { name: 'ô "Phone"' });
    if (form.division) await this.selectOption('Division', form.division);
    if (form.ward) await this.selectOption('Ward', form.ward);
    if (form.address) await this.type(this.address, form.address, { name: 'ô "Address"' });
    await this.type(this.email, form.email, { name: 'ô "Email"' });
    await this.type(this.password, form.password, { name: 'ô "Password"', secret: true });
    await this.type(this.confirmation, form.confirmation, { name: 'ô "Password Confirmation"', secret: true });
  }

  async submit(): Promise<void> {
    await this.click(this.submitButton, { name: 'nút "Register"' });
  }

  async register(form: RegisterForm): Promise<void> {
    await this.fill(form);
    await this.submit();
  }

  /** Thứ tự các ô nhập theo DOM, dùng để kiểm bố cục form. */
  fieldOrder(): Promise<(string | null)[]> {
    return this.page
      .locator('input[data-testid^="register-"], textarea[data-testid^="register-"]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')));
  }
}
