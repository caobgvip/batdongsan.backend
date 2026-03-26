import { NumberField, StringField, StringFieldOptional } from 'src/decorators/field.decorators';
import { CategoryPropertyEnum } from 'src/enums/enums';

export class PropertyRentReqDto {
  @StringField()
  name: string;

  @StringField()
  description: string;

  @StringField()
  price: string;

  @StringField()
  pricePerMonth: string;

  @StringField()
  area: string;

  @StringField()
  bedroomNumber: string;

  @StringField()
  provinceId: string;

  @StringField()
  wardId: string;

  @StringField()
  address: string;

  @NumberField()
  category: CategoryPropertyEnum;
}

export class UpdatedPropertyRentReqDto {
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
  pricePerMonth: string;

  @StringField()
  area: string;

  @StringField()
  bedroomNumber: string;

  @StringField()
  provinceId: string;

  @StringField()
  wardId: string;

  @StringField()
  address: string;

  @NumberField()
  category: CategoryPropertyEnum;

  @StringField()
  fileIds: string;
}