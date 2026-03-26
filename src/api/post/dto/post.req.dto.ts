import { PostStatusEnum } from 'src/enums/enums';
import {
  NumberField,
  StringField,
  StringFieldOptional,
} from '../../../decorators/field.decorators';

export class PostReqDto {
  @StringFieldOptional()
  id?: string;

  @StringField()
  title: string;

  @StringField()
  slug: string;

  @StringField()
  contentJson: string;

  @StringField()
  contentHtml: string;

  @NumberField()
  status: PostStatusEnum;
}

export class PublishPostReqDto {
  @StringFieldOptional()
  id?: string;

  @NumberField()
  status: PostStatusEnum;
}
