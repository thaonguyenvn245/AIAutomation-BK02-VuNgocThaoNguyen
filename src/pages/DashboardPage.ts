import type { Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  welcomeHeading(name: string): Locator {
    return this.page.getByRole('heading', { name: `Welcome ${name}`, exact: true });
  }

  async openFromSidebar(): Promise<void> {
    await this.click(this.sidebarLink('Dashboard'), { name: 'mục "Dashboard" ở menu trái' });
  }
}
