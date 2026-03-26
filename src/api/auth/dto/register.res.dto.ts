import { NumberField, StringField } from '../../../decorators/field.decorators';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class RegisterResDto {
  @Expose()
  @NumberField()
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
  @NumberField()
  status!: number;
}
