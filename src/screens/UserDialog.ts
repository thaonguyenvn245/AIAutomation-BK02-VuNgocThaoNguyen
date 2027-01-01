import type { TestUser } from '../api/models/user.model';
import { BaseScreen, type MobileElement } from './BaseScreen';

const DIALOG_AREA = { left: 210, top: 450, width: 660, height: 1400 };

/** Hộp thoại Add user và Update user, cùng bố cục. */
export class UserDialog extends BaseScreen {
  readonly updateTitle = this.ui('className("android.widget.TextView").text("Update user")');
  readonly name = this.field('Name');
  readonly phone = this.field('Phone');
  readonly address = this.ui('resourceId("address")');
  readonly email = this.field('Email');
  readonly password = this.field('Password');
  readonly confirmation = this.field('Password Confirmation');
  readonly saveButton = this.byText('Save');
  readonly updateButton = this.byText('Update');
  readonly cancelButton = this.byText('Cancel');

  /** Điền các ô, cuộn khi cần. Ô có giá trị rỗng được bỏ qua. */
  async fill({ name, phone, email, password }: Partial<TestUser>, confirmation = password): Promise<void> {
    if (name) await this.type(this.name, name, { name: 'ô "Name"' });
    if (phone) await this.type(this.phone, phone, { name: 'ô "Phone"' });
    if (email) await this.typeBelow(this.email, email, { name: 'ô "Email"' });
    if (password) await this.typeBelow(this.password, password, { name: 'ô "Password"', secret: true });
    if (confirmation) await this.typeBelow(this.confirmation, confirmation, { name: 'ô "Password Confirmation"', secret: true });
  }

  async save(): Promise<void> {
    await this.tap(this.saveButton, { name: 'nút "Save"' });
  }

  /** Nút lưu của hộp thoại Update user. */
  async update(): Promise<void> {
    await this.tap(this.updateButton, { name: 'nút "Update"' });
  }

  async cancel(): Promise<void> {
    await this.tap(this.cancelButton, { name: 'nút "Cancel"' });
  }

  /** Cuộn tới dòng chữ, VD lỗi dưới ô ở phần cuối hộp thoại. */
  async scrollToText(text: string): Promise<MobileElement> {
    const target = this.byText(text);
    await this.swipeUntil(target, DIALOG_AREA, 'up', { name: `"${text}"` });
    return target;
  }

  async scrollToEmail(): Promise<void> {
    await this.swipeUntil(this.email, DIALOG_AREA, 'up', { name: 'ô "Email"' });
  }

  private async typeBelow(target: MobileElement, text: string, named: { name: string; secret?: boolean }): Promise<void> {
    await this.swipeUntil(target, DIALOG_AREA, 'up', named);
    await this.type(target, text, named);
  }
}
