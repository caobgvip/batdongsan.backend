import { NumberField, StringField, StringFieldOptional } from 'src/decorators/field.decorators';
import { CategoryPropertyEnum } from 'src/enums/enums';

export class ProjectReqDto {
  @StringFieldOptional()
  id?: string;

  @StringFieldOptional()
  code?: string;

  @StringField()
  name: string;

  @StringField()
  descriptionOverview: string;

  @StringField()
  descriptionLocation: string;

  @StringField()
  descriptionPremises: string;

  @StringField()
  descriptionUtility: string;

  @StringField()
  area: string;

  @StringField()
  owner: string;

  @StringField()
  address: string;
}