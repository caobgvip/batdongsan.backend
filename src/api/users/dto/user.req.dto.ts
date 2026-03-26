import { StatusEnum } from 'src/enums/enums';
import {
  EmailField,
  NumberField,
  PasswordField,
  StringField,
  StringFieldOptional,
} from '../../../decorators/field.decorators';

export class UserReqDto {
  @StringFieldOptional()
  id?: string;

  @EmailField()
  email: string;

  @PasswordField()
  password: string;

  @StringField()
  fullname: string;

  @StringField()
  phone: string;

  @StringField()
  roleId: string;

  @NumberField()
  status: StatusEnum;
}
