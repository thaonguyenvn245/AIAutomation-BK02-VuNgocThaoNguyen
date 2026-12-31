import type { Browser, ChainablePromiseElement } from 'webdriverio';
import { step } from '../utils/step';

export type Driver = Browser;
export type MobileElement = ChainablePromiseElement;
type Named = { name: string; secret?: boolean };

export const APP_ID = 'com.anhtester.book';
/** App tải chậm vì mọi màn hình nằm trong WebView. */
const TIMEOUT = 20_000;

/** Hành động dùng chung cho mọi màn hình. Mỗi hành động chờ phần tử, ghi log và thành một step. Không chứa assertion. */
export abstract class BaseScreen {
  constructor(protected readonly driver: Driver) {}

  // ----- Locator -----
  /** Phần tử theo UiSelector, VD `ui('text("User")')`. */
  protected ui(selector: string): MobileElement {
    return this.driver.$(`android=new UiSelector().${selector}`);
  }

  byText(text: string): MobileElement {
    return this.ui(`text("${text}")`);
  }

  /** Ô nhập theo nhãn. UiSelector không lọc được theo `hint` nên phải dùng XPath thuộc tính. */
  field(hint: string): MobileElement {
    return this.driver.$(`//android.widget.EditText[@hint="${hint}"]`);
  }

  // ----- Hành động cơ bản -----
  async tap(target: MobileElement, { name }: Named): Promise<void> {
    await step(`Chạm ${name}`, async () => {
      await target.waitForDisplayed({ timeout: TIMEOUT, timeoutMsg: `Không thấy ${name}` });
      await target.click();
    });
  }

  async type(target: MobileElement, text: string, { name, secret }: Named): Promise<void> {
    await step(`Nhập ${name}: "${secret ? '***' : text.length > 60 ? `${text.slice(0, 20)}… (${text.length} ký tự)` : text}"`, async () => {
      await target.waitForExist({ timeout: TIMEOUT, timeoutMsg: `Không thấy ${name}` });
      await target.setValue(text);
      if (await this.driver.isKeyboardShown()) await this.driver.hideKeyboard();
    });
  }

  async getText(target: MobileElement, { name }: Named): Promise<string> {
    return step(`Đọc ${name}`, async () => {
      await target.waitForExist({ timeout: TIMEOUT, timeoutMsg: `Không thấy ${name}` });
      return target.getText();
    });
  }

  /** Chờ phần tử có trên màn hình, trả false thay vì ném lỗi. */
  async isVisible(target: MobileElement, { name }: Named, timeout = TIMEOUT): Promise<boolean> {
    return step(`Kiểm ${name} có hiện không`, () => target.waitForDisplayed({ timeout }).then(() => true, () => false));
  }

  /** Chờ phần tử biến mất, trả false nếu vẫn còn. */
  async isGone(target: MobileElement, { name }: Named, timeout = TIMEOUT): Promise<boolean> {
    return step(`Kiểm ${name} đã biến mất`, () => target.waitForDisplayed({ timeout, reverse: true }).then(() => true, () => false));
  }

  /** Vuốt trong một vùng cho tới khi phần tử xuất hiện trong cây. */
  protected async swipeUntil(target: MobileElement, area: { left: number; top: number; width: number; height: number }, direction: 'left' | 'up', { name }: Named): Promise<void> {
    await step(`Vuốt tới ${name}`, async () => {
      for (let attempt = 0; attempt < 8 && !(await target.isExisting()); attempt++) {
        await this.driver.execute('mobile: swipeGesture', { ...area, direction, percent: 0.6 });
      }
      await target.waitForExist({ timeout: TIMEOUT, timeoutMsg: `Vuốt không tới ${name}` });
    });
  }

  async openTab(tab: 'Dashboard' | 'User' | 'Book' | 'Promotion' | 'File'): Promise<void> {
    await this.tap(this.byText(tab), { name: `tab "${tab}"` });
  }
}
