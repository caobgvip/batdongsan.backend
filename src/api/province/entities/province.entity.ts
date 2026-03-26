import { ProvinceTypeEnum, StatusEnum } from 'src/enums/enums';
import { Column, Entity, PrimaryGeneratedColumn, Index, OneToMany } from 'typeorm';
import { AbstractEntity } from 'src/database/entites/abstract.entity';
import { WardEntity } from './ward.entity';
import { PropertyRentEntity } from 'src/api/property-rent/entity/property-rent.entity';
import { PropertySaleEntity } from 'src/api/property-sale/entity/property-sale.entity';

@Entity('PROVINCES')
export class ProvinceEntity extends AbstractEntity {
  constructor(data?: Partial<ProvinceEntity>) {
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

  @Column({ name: 'PROVINCE_TYPE' })
  provinceType: ProvinceTypeEnum;

  @OneToMany(() => WardEntity, (ward) => ward.province)
  wards?: WardEntity[];

  @OneToMany(() => PropertyRentEntity, (propertyRent) => propertyRent.province)
  propertyRents?: PropertyRentEntity[];

  @OneToMany(() => PropertySaleEntity, (propertySale) => propertySale.province)
  propertySales?: PropertySaleEntity[];
}
