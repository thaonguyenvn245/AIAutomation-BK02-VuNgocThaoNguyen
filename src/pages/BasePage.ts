import { expect, type Locator, type Page } from '@playwright/test';

export class BasePage {
  constructor(readonly page: Page) {}

  /** Thông báo nổi có đúng nội dung. Toast tự đóng, nên assert ngay sau thao tác. */
  toast(message: string | RegExp): Locator {
    return this.page
      .getByRole('region', { name: /Notifications/ })
      .getByRole('listitem')
      .filter({ hasText: message });
  }

  get accountButton(): Locator {
    return this.page.getByTestId('account-button');
  }

  get sidebar(): Locator {
    return this.page.getByTestId('nav-desktop');
  }

  async openAccountMenu(): Promise<void> {
    await this.accountButton.click();
    await expect(this.page.getByRole('menu')).toBeVisible();
  }

  async openFromMenu(item: 'Home' | 'Profile' | 'Settings'): Promise<void> {
    await this.openAccountMenu();
    await this.page.getByRole('menuitem', { name: item, exact: true }).click();
  }

  async logout(): Promise<void> {
    await this.openAccountMenu();
    await this.page.getByRole('button', { name: 'Logout' }).click();
    await this.page.waitForURL(/\/sign-in/);
  }

  /** Chọn một mục ở ô địa chỉ dạng autocomplete. */
  async choose(field: 'Division' | 'Ward', value: string): Promise<void> {
    const box = this.page.getByRole('combobox', { name: field });
    await expect(box).toBeEnabled();
    await box.fill(value);
    await this.page.getByRole('option', { name: value, exact: true }).click();
    await expect(box).toHaveValue(value);
  }

  textbox(name: string): Locator {
    return this.page.getByRole('textbox', { name, exact: true });
  }
}
