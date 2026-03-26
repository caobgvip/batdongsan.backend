import { StatusEnum } from 'src/enums/enums';
import { StringField } from '../../../decorators/field.decorators';
import { Exclude, Expose, Type } from 'class-transformer';
import { RoleResDto } from 'src/api/roles/dto/role.res.dto';

@Exclude()
export class UserResDto {
  @Expose()
  @StringField()
  id!: string;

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
  position!: string;

  @Expose()
  lastActivedTime?: Date;

  @Expose()
  status!: StatusEnum;

  @Expose()
  @Type(() => RoleResDto)
  role?: RoleResDto;
}
