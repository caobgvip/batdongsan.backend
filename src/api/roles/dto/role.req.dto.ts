import { StringField, StringFieldOptional, StringFieldOptionalAllowEmpty } from 'src/decorators/field.decorators';

export class RoleReqDto {
  @StringFieldOptional()
  id?: string;

  @StringField()
  code: string;

  @StringField()
  name: string;

  @StringFieldOptionalAllowEmpty()
  description: string;
}