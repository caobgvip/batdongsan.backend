import { Exclude, Expose } from 'class-transformer';
import { DateField, StringField } from 'src/decorators/field.decorators';
import { MessageTypeEnum, StatusEnum } from 'src/enums/enums';

@Exclude()
export class ConversationResDto {
  @Expose()
  @StringField()
  id: string;

  @Expose()
  @StringField()
  userId: string;

  @Expose()
  @StringField()
  agentId: string;

  @Expose()
  @StringField()
  propertyRentId: string;

  @Expose()
  @StringField()
  propertySaleId: string;

  @Expose()
  @DateField()
  userLastReadAt: Date;

  @Expose()
  @DateField()
  agentLastReadAt: Date;

  @Expose()
  status: StatusEnum;
}

@Exclude()
export class MessageResDto {
  @Expose()
  @StringField()
  id: string;

  @Expose()
  @StringField()
  conversationId: string;

  @Expose()
  @StringField()
  senderId: string;

  @Expose()
  @StringField()
  content: string;

  @Expose()
  @StringField()
  messageType: MessageTypeEnum;

  @Expose()
  @StringField()
  fileIds: string;

  @Expose()
  @StringField()
  images: string[];
}