import { NumberField, StringField, StringFieldOptional } from 'src/decorators/field.decorators';
import { CategoryPropertyEnum } from 'src/enums/enums';

export class PropertySaleReqDto {
  @StringField()
  name: string;

  @StringField()
  description: string;

  @StringField()
  price: string;

  @StringField()
  pricePerMeter: string;

  @StringField()
  area: string;

  @StringField()
  bedroomNumber: string;

  @StringField()
  facade: string;

  @StringField()
  provinceId: string;

  @StringField()
  wardId: string;

  @StringField()
  address: string;

  @NumberField()
  category: CategoryPropertyEnum;

  @StringField()
  legal: string;
}

export class UpdatedPropertySaleReqDto {
  @StringFieldOptional()
  id?: string;

  @StringFieldOptional()
  code?: string;

  @StringField()
  name: string;

  @StringField()
  description: string;

  @StringField()
  price: string;

  @StringField()
  pricePerMeter: string;

  @StringField()
  area: string;

  @StringField()
  bedroomNumber: string;

  @StringField()
  facade: string;

  @StringField()
  provinceId: string;

  @StringField()
  wardId: string;

  @StringField()
  address: string;

  @NumberField()
  category: CategoryPropertyEnum;

  @StringField()
  legal: string;

  @StringField()
  fileIds: string;
}