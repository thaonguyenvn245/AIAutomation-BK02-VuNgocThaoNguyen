import { step } from '../utils/step';
import { BaseScreen, type MobileElement } from './BaseScreen';

const SEARCH_HINT = 'Search user (name, email, phone or address)';

export class UserListScreen extends BaseScreen {
  readonly title = this.byText('User Management');
  readonly newUserButton = this.byText('New user');
  readonly searchBox = this.field(SEARCH_HINT);
  readonly filterButton = this.driver.$(`//android.widget.EditText[@hint="${SEARCH_HINT}"]/following::android.widget.Button[1]`);
  readonly pageTwo = this.byText('Go to page 2');
  readonly previousPage = this.byText('Go to previous page');
  readonly nextPage = this.byText('Go to next page');
  readonly editItem = this.byText('Edit');
  readonly deleteItem = this.byText('Delete');
  readonly filterValue = this.field('Value');
  readonly noData = this.byText('No Data');
  readonly deleteMessage = this.ui('textStartsWith("Confirm you want to delete user")');
  readonly confirmDeleteButton = this.ui('resourceId("dialog-delete-action")');

  async open(): Promise<void> {
    await this.openTab('User');
    await this.title.waitForDisplayed({ timeout: 20_000 });
  }

  /** Dòng chứa email: phần tử bấm được gần nhất bọc quanh email. */
  private rowOf(email: string): string {
    return `//android.widget.TextView[@text="${email}"]/ancestor::android.view.View[@clickable="true"][1]`;
  }

  row(email: string): MobileElement {
    return this.driver.$(this.rowOf(email));
  }

  /** Tên trong bảng, không tính chữ đang gõ ở ô tìm kiếm. */
  nameInList(name: string): MobileElement {
    return this.ui(`className("android.widget.TextView").text("${name}")`);
  }

  /** Nút ⋮ không có nhãn, nên tìm theo dòng. */
  rowMenuButton(email: string): MobileElement {
    return this.driver.$(`${this.rowOf(email)}//android.widget.Button`);
  }

  /** Số dòng đang hiện, đếm theo ô email. */
  async rowCount(): Promise<number> {
    return step('Đếm số dòng', async () => this.driver.$$('//android.widget.TextView[contains(@text, "@")]').length);
  }

  /** Gõ từ khoá và chờ bảng chỉ còn dòng của email. */
  async search(keyword: string, email: string): Promise<void> {
    await this.type(this.searchBox, keyword, { name: 'ô tìm kiếm' });
    await this.waitForSingleRow(email);
  }

  async waitForSingleRow(email: string): Promise<void> {
    await step(`Chờ bảng chỉ còn dòng ${email}`, () =>
      this.driver.waitUntil(async () => (await this.row(email).isExisting()) && (await this.rowCount()) === 1, {
        timeout: 25_000,
        interval: 500,
        timeoutMsg: `Bảng không lọc còn đúng dòng ${email}`,
      }),
    );
  }


  async openRowMenu(email: string): Promise<void> {
    await this.tap(this.rowMenuButton(email), { name: `nút ⋮ của ${email}` });
    await this.editItem.waitForDisplayed({ timeout: 20_000 });
  }

  async openEdit(email: string): Promise<void> {
    await this.openRowMenu(email);
    await this.tap(this.editItem, { name: 'mục "Edit"' });
  }

  async openDelete(email: string): Promise<void> {
    await this.openRowMenu(email);
    await this.tap(this.deleteItem, { name: 'mục "Delete"' });
  }

  async confirmDelete(): Promise<void> {
    await this.tap(this.confirmDeleteButton, { name: 'nút đỏ "Delete"' });
  }

  async openNewUser(): Promise<void> {
    await this.tap(this.newUserButton, { name: 'nút "New user"' });
  }

  /** Lọc theo một điều kiện. Ô Value nằm ngoài màn hình nên phải vuốt ngang vùng lọc. */
  async filterBy(field: string, operator: string, value: string): Promise<void> {
    await step(`Lọc ${field} ${operator} "${value}"`, async () => {
      if (!(await this.ui('resourceId("remove")').isExisting())) await this.tap(this.filterButton, { name: 'icon lọc' });
      await this.choose(0, field);
      await this.choose(1, operator);
      await this.swipeUntil(this.filterValue, { left: 100, top: 520, width: 880, height: 160 }, 'left', { name: 'ô "Value"' });
      await this.type(this.filterValue, value, { name: 'ô "Value"' });
    });
  }

  private async choose(spinner: number, option: string): Promise<void> {
    await this.tap(this.ui(`className("android.widget.Spinner").instance(${spinner})`), { name: `ô chọn thứ ${spinner + 1}` });
    await this.tap(this.ui(`className("android.view.View").text("${option}")`), { name: `mục "${option}"` });
  }
}
