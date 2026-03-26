import { CategoryPropertyEnum, StatusEnum } from 'src/enums/enums';
import { Column, Entity, PrimaryGeneratedColumn, OneToMany, Index } from 'typeorm';
import { AbstractEntity } from 'src/database/entites/abstract.entity';
import { PropertyRentEntity } from 'src/api/property-rent/entity/property-rent.entity';
import { PropertySaleEntity } from 'src/api/property-sale/entity/property-sale.entity';

@Entity('PROJECTS')
export class ProjectEntity extends AbstractEntity {
  constructor(data?: Partial<ProjectEntity>) {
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

  @Column({ name: 'DESCRIPTION_OVERVIEW' })
  descriptionOverview: string;

  @Column({ name: 'DESCRIPTION_LOCATION' })
  descriptionLocation: string;

  @Column({ name: 'DESCRIPTION_PREMISES' })
  descriptionPremises: string;

  @Column({ name: 'DESCRIPTION_UTILITY' })
  descriptionUtility: string;

  @Column({ name: 'AREA' })
  area: string;

  @Column({ name: 'OWNER' })
  owner: string;

  @Column({ name: 'ADDRESS' })
  address: string;

  @Column({ name: 'STATUS', type: 'int' })
  status: StatusEnum;

  @OneToMany(() => PropertySaleEntity, (PropertySale) => PropertySale.project)
  PropertySale?: PropertySaleEntity[];

  @OneToMany(() => PropertyRentEntity, (PropertyRent) => PropertyRent.project)
  PropertyRent?: PropertyRentEntity[];
}
