import { Exclude, Expose } from 'class-transformer';
import { StringField } from 'src/decorators/field.decorators';
import { PostStatusEnum } from 'src/enums/enums';

@Exclude()
export class PostResDto {
  @Expose()
  @StringField()
  id: string;

  @Expose()
  @StringField()
  title: string;

  @Expose()
  @StringField()
  slug: string;

  @Expose()
  @StringField()
  contentJson: string;

  @Expose()
  @StringField()
  contentHtml: string;

  @Expose()
  @StringField()
  authorId: string;

  @Expose()
  @StringField()
  publishedAt: string;

  @Expose()
  @StringField()
  views: string;

  @Expose()
  status: PostStatusEnum;
}

@Exclude()
export class UploadFileResDto {
  @Expose()
  @StringField()
  id: string;

  @Expose()
  @StringField()
  s3Key: string;

  @Expose()
  @StringField()
  fileName: string;

  @Expose()
  @StringField()
  originalName: string;

  @Expose()
  @StringField()
  fileSize: number;

  @Expose()
  @StringField()
  mimeType: string;

  @Expose()
  @StringField()
  url?: string;
}