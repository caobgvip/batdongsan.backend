import { NumberField, StringField } from '../../../decorators/field.decorators';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class LoginResDto {
  @Expose()
  @StringField()
  id!: number;

  @Expose()
  @StringField()
  email!: string;

  @Expose()
  @StringField()
  fullname!: string; 

  @Expose()
  @StringField()
  phone!: string;

  @Expose()
  @StringField()
  roleId!: string;

  @Expose()
  @StringField()
  accessToken!: string;

  @Expose()
  @StringField()
  refreshToken!: string;

  @Expose()
  @NumberField()
  tokenExpires!: number;
}
