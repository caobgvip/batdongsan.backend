import { Exclude, Expose } from 'class-transformer';
import { NumberField, StringField, StringFieldOptionalAllowEmpty } from 'src/decorators/field.decorators';
import { CategoryPropertyEnum, StatusEnum } from 'src/enums/enums';

@Exclude()
export class ProjectResDto {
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
  descriptionOverview: string;

  @Expose()
  @StringField()
  descriptionLocation: string;

  @Expose()
  @StringField()
  descriptionPremises: string;

  @Expose()
  @StringField()
  descriptionUtility: string;

  @Expose()
  @StringField()
  area: string;

  @Expose()
  @StringField()
  owner: string;

  @Expose()
  @StringField()
  address: string;

  @Expose()
  status: StatusEnum;
}