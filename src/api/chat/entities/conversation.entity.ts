import { StatusEnum } from 'src/enums/enums';
import { Column, Entity, PrimaryGeneratedColumn, Index, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { AbstractEntity } from 'src/database/entites/abstract.entity';
import { PropertyRentEntity } from 'src/api/property-rent/entity/property-rent.entity';
import { PropertySaleEntity } from 'src/api/property-sale/entity/property-sale.entity';
import { MessageEntity } from './message.entity';
import { UserEntity } from 'src/api/users/entites/user.entity';

@Entity('CONVERSATIONS')
export class ConversationEntity extends AbstractEntity {
  constructor(data?: Partial<ConversationEntity>) {
    super();
    Object.assign(this, data);
  }

  @Index()
  @PrimaryGeneratedColumn('uuid', { name: 'ID' })
  id: string;

  @Column({ name: 'USER_ID' })
  userId: string;

  @Column({ name: 'AGENT_ID' })
  agentId: string;

  @Column({ name: 'PROPERTY_RENT_ID', nullable: true })
  propertyRentId: string;

  @Column({ name: 'PROPERTY_SALE_ID', nullable: true })
  propertySaleId: string;

  @Column({ name: 'USER_LAST_READ_AT', type: 'timestamp', nullable: true })
  userLastReadAt: Date;

  @Column({ name: 'AGENT_LAST_READ_AT', type: 'timestamp', nullable: true })
  agentLastReadAt: Date;

  @Column({ name: 'STATUS', type: 'int' })
  status: StatusEnum;

  @ManyToOne(() => PropertyRentEntity, (propertyRent) => propertyRent.conversations)
  @JoinColumn({ name: 'PROPERTY_RENT_ID', referencedColumnName: 'id' })
  propertyRent?: PropertyRentEntity;

  @ManyToOne(() => PropertySaleEntity, (propertySale) => propertySale.conversations)
  @JoinColumn({ name: 'PROPERTY_SALE_ID', referencedColumnName: 'id' })
  propertySale?: PropertySaleEntity;

  @ManyToOne(() => UserEntity, (user) => user.conversationsUser)
  @JoinColumn({ name: 'USER_ID', referencedColumnName: 'id' })
  user: UserEntity;

  @ManyToOne(() => UserEntity, (agent) => agent.conversationsAgent)
  @JoinColumn({ name: 'AGENT_ID', referencedColumnName: 'id' })
  agent: UserEntity;

  @OneToMany(() => MessageEntity, (message) => message.conversation)
  messages?: MessageEntity[];
}
