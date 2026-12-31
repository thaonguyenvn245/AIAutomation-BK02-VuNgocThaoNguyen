import { BasePage } from './BasePage';

export class ProfilePage extends BasePage {
  readonly heading = this.page.getByRole('heading', { name: 'My Profile' });
  readonly breadcrumb = this.page.getByText('Change my profile');
  readonly uploadPhoto = this.page.getByText('Upload photo');
  readonly name = this.textbox('Name');
  readonly phone = this.textbox('Phone');
  readonly division = this.combobox('Division');
  readonly ward = this.combobox('Ward');
  readonly address = this.textbox('Address');
  readonly email = this.textbox('Email');
  readonly saveButton = this.page.getByRole('button', { name: 'Save Profile' });
  readonly resetButton = this.page.getByRole('button', { name: 'Reset' });
  readonly nameError = this.page.getByTestId('profile-name-error');
  readonly emailError = this.page.getByTestId('profile-email-error');

  /** Vào qua menu avatar. */
  async open(): Promise<void> {
    await this.openFromMenu('Profile');
    await this.heading.waitFor();
  }

  async openDirectly(): Promise<void> {
    await this.navigate('/user-management/my-profile');
  }

  async updateName(name: string): Promise<void> {
    await this.type(this.name, name, { name: 'ô "Name"' });
    await this.save();
  }

  async updateEmail(email: string): Promise<void> {
    await this.type(this.email, email, { name: 'ô "Email"' });
    await this.save();
  }

  async updateContact(contact: { name: string; phone: string; division: string; ward: string; address: string }): Promise<void> {
    await this.type(this.name, contact.name, { name: 'ô "Name"' });
    await this.type(this.phone, contact.phone, { name: 'ô "Phone"' });
    await this.selectOption('Division', contact.division);
    await this.selectOption('Ward', contact.ward);
    await this.type(this.address, contact.address, { name: 'ô "Address"' });
    await this.save();
  }

  async save(): Promise<void> {
    await this.click(this.saveButton, { name: 'nút "Save Profile"' });
  }
}
