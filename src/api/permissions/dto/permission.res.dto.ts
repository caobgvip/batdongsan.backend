import { Exclude, Expose } from 'class-transformer';
import { NumberField, StringField } from 'src/decorators/field.decorators';

@Exclude()
export class PermissionResDto {
  @Expose()
  @StringField()
  id: string;

  @Expose()
  @StringField()
  code: string;

  @Expose()
  @StringField()
  name: string;

  @Expose()
  @StringField()
  description: string;

  @Expose()
  @StringField()
  module: string;

  @Expose()
  @StringField()
  action: string;

  @Expose()
  @NumberField()
  status: number;
}