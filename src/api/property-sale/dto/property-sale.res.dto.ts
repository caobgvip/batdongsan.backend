import { Exclude, Expose } from 'class-transformer';
import { ProvinceResDto, WardResDto } from 'src/api/province/dto/province.res.dto';
import { ClassField, NumberField, StringField, StringFieldOptionalAllowEmpty } from 'src/decorators/field.decorators';
import { CategoryPropertyEnum, StatusEnum } from 'src/enums/enums';

@Exclude()
export class PropertySaleResDto {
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
  @StringFieldOptionalAllowEmpty()
  description: string;

  @Expose()
  @StringField()
  price: string;

  @Expose()
  @StringField()
  pricePerMeter: string;

  @Expose()
  @StringField()
  area: string;

  @Expose()
  @StringField()
  bedroomNumber: string;

  @Expose()
  @StringField()
  facade: string;

  @Expose()
  @ClassField(() => ProvinceResDto)
  province: ProvinceResDto;

  @Expose()
  @ClassField(() => WardResDto)
  ward: WardResDto;

  @Expose()
  @StringField()
  address: string;

  @Expose()
  @NumberField()
  category: CategoryPropertyEnum;

  @Expose()
  @StringField()
  legal: string;

  @Expose()
  status: StatusEnum;

  @Expose()
  @StringField()
  fileIds: string;

  @Expose()
  @StringField()
  images: string[];
}