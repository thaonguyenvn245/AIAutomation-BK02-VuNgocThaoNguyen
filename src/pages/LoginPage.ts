import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly heading = this.page.getByRole('heading', { name: 'Sign in' });
  readonly email = this.textbox('Email address');
  readonly password = this.textbox('Password');
  readonly submitButton = this.page.getByRole('button', { name: 'Login account' });
  readonly emailError = this.page.getByTestId('login-email-error');
  readonly passwordError = this.page.getByTestId('login-password-error');

  async goto(): Promise<void> {
    await this.page.goto('/sign-in');
    await expect(this.submitButton).toBeEnabled();
  }

  async submit(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submitButton.click();
  }

  /** Đăng nhập và chờ Dashboard hiện thẻ chào. */
  async loginAs({ email, password }: { email: string; password: string }): Promise<void> {
    await this.goto();
    await this.submit(email, password);
    await expect(this.page.getByTestId('home-welcome-link')).toBeVisible();
  }
}
