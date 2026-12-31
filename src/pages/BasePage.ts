import type { Locator, Page, Request, Response } from '@playwright/test';
import { step } from '../utils/step';

/** Tên phần tử trong log và report, VD `ô "Email"`. */
type Named = { name: string; secret?: boolean };

/**
 * Hành động dùng chung cho mọi trang. Mỗi hành động chờ phần tử sẵn sàng, ghi log và thành một step.
 * Page chỉ chứa locator và thao tác; assertion nằm ở file test.
 */
export abstract class BasePage {
  // Phần tử chung: header, menu trái, menu tài khoản.
  readonly accountButton: Locator;
  readonly sidebar: Locator;
  readonly menuItems: Locator;
  readonly logoutButton: Locator;

  constructor(readonly page: Page) {
    this.accountButton = page.getByTestId('account-button');
    this.sidebar = page.getByTestId('nav-desktop');
    this.menuItems = page.getByRole('menuitem');
    this.logoutButton = page.getByRole('button', { name: 'Logout' });
  }

  /** Thông báo nổi. Tự đóng sau vài giây, nên assert ngay sau thao tác. */
  toast(message: string | RegExp): Locator {
    return this.page.getByRole('region', { name: /Notifications/ }).getByRole('listitem').filter({ hasText: message });
  }

  sidebarLink(name: string): Locator {
    return this.sidebar.getByRole('link', { name, exact: true });
  }

  // ----- Hành động cơ bản -----
  async navigate(path: string): Promise<void> {
    await step(`Mở ${path}`, () => this.page.goto(path));
  }

  async reload(): Promise<void> {
    await step('Tải lại trang', () => this.page.reload());
  }

  async click(target: Locator, { name }: Named): Promise<void> {
    await step(`Bấm ${name}`, async () => {
      await target.waitFor({ state: 'visible' });
      await target.click();
    });
  }

  async type(target: Locator, text: string, { name, secret }: Named): Promise<void> {
    const shown = secret ? '***' : text.length > 60 ? `${text.slice(0, 20)}… (${text.length} ký tự)` : text;
    await step(`Nhập ${name}: "${shown}"`, async () => {
      await target.waitFor({ state: 'visible' });
      await target.fill(text);
    });
  }

  async getText(target: Locator, { name }: Named): Promise<string> {
    return step(`Đọc ${name}`, async () => {
      await target.waitFor({ state: 'visible' });
      return (await target.innerText()).trim();
    });
  }

  /** Chờ phần tử hiện trong thời hạn, trả false thay vì ném lỗi. */
  async isVisible(target: Locator, { name }: Named, timeout = 5_000): Promise<boolean> {
    return step(`Kiểm ${name} có hiện không`, () => target.waitFor({ state: 'visible', timeout }).then(() => true, () => false));
  }

  /** Chọn một mục của ô địa chỉ dạng autocomplete. */
  async selectOption(field: 'Division' | 'Ward', value: string): Promise<void> {
    await step(`Chọn ${field}: "${value}"`, async () => {
      await this.combobox(field).fill(value);
      await this.page.getByRole('option', { name: value, exact: true }).click();
    });
  }

  // ----- Menu tài khoản -----
  async openAccountMenu(): Promise<void> {
    await this.click(this.accountButton, { name: 'nút avatar' });
    await this.menuItems.first().waitFor();
  }

  async openFromMenu(item: 'Home' | 'Profile' | 'Settings'): Promise<void> {
    await this.openAccountMenu();
    await this.click(this.page.getByRole('menuitem', { name: item, exact: true }), { name: `mục "${item}"` });
  }

  async logout(): Promise<void> {
    await this.openAccountMenu();
    await this.click(this.logoutButton, { name: 'nút "Logout"' });
    await this.page.waitForURL(/\/sign-in/);
  }

  /** Tên hoặc email hiện trong menu tài khoản đang mở. */
  accountText(text: string): Locator {
    return this.page.getByRole('presentation').getByText(text, { exact: true });
  }

  // ----- Quan sát network và trình duyệt -----
  /** Ghi lại các request ghi dữ liệu tới một endpoint kể từ lúc gọi. */
  recordRequests(path: string): Request[] {
    const seen: Request[] = [];
    this.page.on('request', (request) => {
      if (['POST', 'PATCH'].includes(request.method()) && request.url().endsWith(path)) seen.push(request);
    });
    return seen;
  }

  /** Thực hiện thao tác và trả về response của request ghi dữ liệu mà nó gây ra. */
  async waitForApi(method: 'POST' | 'PATCH', path: string, action: () => Promise<void>): Promise<Response> {
    const [response] = await Promise.all([
      this.page.waitForResponse((r) => r.url().endsWith(path) && r.request().method() === method),
      action(),
    ]);
    return response;
  }

  /** Tên khoá localStorage và cookie đang có, không đọc giá trị. */
  async storageKeys(): Promise<string[]> {
    return step('Đọc tên khoá localStorage và cookie', () =>
      this.page.evaluate(() => [...Object.keys(localStorage), ...document.cookie.split(';').map((pair) => pair.split('=')[0]!.trim())]),
    );
  }

  protected textbox(name: string): Locator {
    return this.page.getByRole('textbox', { name, exact: true });
  }

  protected combobox(name: 'Division' | 'Ward'): Locator {
    return this.page.getByRole('combobox', { name });
  }
}
