import type { TestUser } from '../api/models/user.model';
import { step } from '../utils/step';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly heading = this.page.getByRole('heading', { name: 'Sign in' });
  readonly helpLink = this.page.getByRole('link', { name: 'Need help?' });
  readonly signUpLink = this.page.getByRole('link', { name: 'Get started' });
  readonly email = this.textbox('Email address');
  readonly password = this.textbox('Password');
  readonly showPasswordButton = this.page.getByRole('button', { name: 'Show password' });
  readonly submitButton = this.page.getByRole('button', { name: 'Login account' });
  readonly emailError = this.page.getByTestId('login-email-error');
  readonly passwordError = this.page.getByTestId('login-password-error');
  private readonly welcome = this.page.getByTestId('home-welcome-link');

  async open(): Promise<void> {
    await this.navigate('/sign-in');
    await this.submitButton.waitFor();
  }

  async submit(email: string, password: string): Promise<void> {
    await this.type(this.email, email, { name: 'ô "Email address"' });
    await this.type(this.password, password, { name: 'ô "Password"', secret: true });
    await this.click(this.submitButton, { name: 'nút "Login account"' });
  }

  /** Đăng nhập từ đầu và chờ vào Dashboard. */
  async loginAs({ email, password }: Pick<TestUser, 'email' | 'password'>): Promise<void> {
    await step(`Đăng nhập bằng ${email}`, async () => {
      await this.open();
      await this.submit(email, password);
      await this.welcome.waitFor();
    });
  }
}
