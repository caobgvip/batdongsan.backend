import { MessageTypeEnum } from 'src/enums/enums';
import { NumberField, StringField, StringFieldOptional } from '../../../decorators/field.decorators';

export class CreateConversationReqDto {
  @StringField()
  userId: string;

  @StringField()
  agentId: string;

  @StringFieldOptional()
  propertyRentId: string;

  @StringFieldOptional()
  propertySaleId: string;
}

export class SendMessageReqDto {
  @StringField()
  conversationId: string;

  @StringFieldOptional()
  content: string;

  @NumberField()
  messageType: MessageTypeEnum;
}