import { EmailField, PasswordField, StringField } from '../../../decorators/field.decorators';

export class RegisterReqDto {
  @EmailField()
  email!: string;

  @PasswordField()
  password!: string;

  @StringField()
  fullname!: string;

  @StringField()
  phone!: string;
}
