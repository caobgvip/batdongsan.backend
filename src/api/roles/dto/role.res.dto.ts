import { Exclude, Expose } from 'class-transformer';
import { StringField } from 'src/decorators/field.decorators';
import { StatusEnum } from 'src/enums/enums';

@Exclude()
export class RoleResDto {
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
  status: StatusEnum;
}