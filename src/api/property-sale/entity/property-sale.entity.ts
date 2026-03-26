import { CategoryPropertyEnum, StatusEnum } from 'src/enums/enums';
import { Column, Entity, PrimaryGeneratedColumn, OneToMany, Index, ManyToOne, JoinColumn } from 'typeorm';
import { AbstractEntity } from 'src/database/entites/abstract.entity';
import { ProjectEntity } from 'src/api/project/entities/project.entity';
import { ConversationEntity } from 'src/api/chat/entities/conversation.entity';
import { ProvinceEntity } from 'src/api/province/entities/province.entity';
import { WardEntity } from 'src/api/province/entities/ward.entity';

@Entity('PROPERTY_SALE')
export class PropertySaleEntity extends AbstractEntity {
  constructor(data?: Partial<PropertySaleEntity>) {
    super();
    Object.assign(this, data);
  }

  @Index()
  @PrimaryGeneratedColumn('uuid', { name: 'ID' })
  id: string;

  @Index()
  @Column({ name: 'CODE' })
  code: string;

  @Column({ name: 'NAME' })
  name: string;

  @Column({ name: 'DESCRIPTION' })
  description: string;

  @Column({ name: 'PRICE' })
  price: string;

  @Column({ name: 'PRICE_PER_METER' })
  pricePerMeter: string;

  @Column({ name: 'AREA' })
  area: string;

  @Column({ name: 'BEDROOM_NUMBER' })
  bedroomNumber: string;

  @Column({ name: 'FACADE' })
  facade: string;

  @Column({ name: 'PROVINCE_ID' })
  provinceId: string;

  @Column({ name: 'WARD_ID' })
  wardId: string;

  @Column({ name: 'ADDRESS' })
  address: string;

  @Column({ name: 'CATEGORY', type: 'int' })
  category: CategoryPropertyEnum;

  @Column({ name: 'LEGAL' })
  legal: string;

  @Column({ name: 'PROJECT_ID', nullable: true })
  projectId: string;

  @Column({ name: 'STATUS', type: 'int' })
  status: StatusEnum;

  @Column({ name: 'FILE_IDS', type: 'text' })
  fileIds: string;
  
  @ManyToOne(() => ProjectEntity, (project) => project.PropertySale)
  @JoinColumn({ name: 'PROJECT_ID', referencedColumnName: 'id' })
  project?: ProjectEntity;

  @OneToMany(() => ConversationEntity, (conversation) => conversation.propertySale)
  conversations?: ConversationEntity[];

  @ManyToOne(() => ProvinceEntity, (province) => province.propertySales)
  @JoinColumn({ name: 'PROVINCE_ID', referencedColumnName: 'id' })
  province?: ProvinceEntity;

  @ManyToOne(() => WardEntity, (ward) => ward.propertySales)
  @JoinColumn({ name: 'WARD_ID', referencedColumnName: 'id' })
  ward?: WardEntity;
}
