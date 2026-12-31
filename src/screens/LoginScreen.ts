import type { TestUser } from '../api/models/user.model';
import { step } from '../utils/step';
import { BaseScreen } from './BaseScreen';

export class LoginScreen extends BaseScreen {
  readonly signInCard = this.byText('Book management sign in');
  readonly submitButton = this.byText('Login account');

  /** Đăng nhập từ Dashboard của khách và chờ thẻ chào. */
  async loginAs(user: TestUser): Promise<void> {
    await this.tap(this.signInCard, { name: 'thẻ "Book management sign in"' });
    await this.submit(user);
  }

  /** Đăng nhập khi đang ở trang Sign in, VD ngay sau khi đăng xuất. */
  async submit({ name, email, password }: TestUser): Promise<void> {
    await step(`Đăng nhập trên app bằng ${email}`, async () => {
      await this.type(this.field('Email address'), email, { name: 'ô "Email address"' });
      await this.type(this.field('Password'), password, { name: 'ô "Password"', secret: true });
      await this.tap(this.submitButton, { name: 'nút "Login account"' });
      await this.welcome(name).waitForDisplayed({ timeout: 30_000, timeoutMsg: 'Không vào được Dashboard' });
    });
  }

  welcome(name: string) {
    return this.byText(`Welcome ${name}`);
  }

  /** Avatar là nút mang chữ cái đầu của tên. */
  async logout(name: string): Promise<void> {
    await this.tap(this.ui(`className("android.widget.Button").text("${name.charAt(0).toUpperCase()}")`), { name: 'nút avatar' });
    await this.tap(this.byText('Logout'), { name: 'nút "Logout"' });
    await this.submitButton.waitForDisplayed({ timeout: 20_000 });
  }
}
