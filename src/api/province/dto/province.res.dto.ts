import { Exclude, Expose } from 'class-transformer';
import { StringField } from 'src/decorators/field.decorators';
import { ProvinceTypeEnum, WardTypeEnum } from 'src/enums/enums';

@Exclude()
export class ProvinceResDto {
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
  provinceType: ProvinceTypeEnum;
}

@Exclude()
export class WardResDto {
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
  wardType: WardTypeEnum;
}