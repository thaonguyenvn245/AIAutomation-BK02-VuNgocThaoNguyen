import { BasePage } from './BasePage';

/** Danh sách User và Book: chỉ phần cần để kiểm phiên đăng nhập. */
export class ManagementPage extends BasePage {
  readonly userHeading = this.page.getByRole('heading', { name: 'User Management' });
  readonly newUserButton = this.page.getByText('New user', { exact: true });
  readonly newBookButton = this.page.getByText('New book', { exact: true });

  async openUsers(): Promise<void> {
    await this.navigate('/user-management');
    await this.userHeading.waitFor();
  }

  async openBooks(): Promise<void> {
    await this.navigate('/book-management');
  }
}
