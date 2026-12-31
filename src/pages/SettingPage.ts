import type { Response } from '@playwright/test';
import { BasePage } from './BasePage';

export class SettingPage extends BasePage {
  readonly saveButton = this.page.getByRole('button', { name: 'Save', exact: true });

  async open(): Promise<void> {
    await this.openFromMenu('Settings');
    await this.saveButton.waitFor();
  }

  /** Chọn theme và màu rồi lưu, trả về response của request lưu. */
  async save(theme: 'Light' | 'Dark' | 'System', color: string): Promise<Response> {
    await this.click(this.page.getByRole('tab', { name: theme }), { name: `theme "${theme}"` });
    await this.click(this.page.getByTestId(`setting-color-${color}`), { name: `màu ${color}` });
    return this.waitForApi('PATCH', '/api/profile', () => this.click(this.saveButton, { name: 'nút "Save"' }));
  }
}
