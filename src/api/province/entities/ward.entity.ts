import { ProvinceTypeEnum, StatusEnum, WardTypeEnum } from 'src/enums/enums';
import { Column, Entity, PrimaryGeneratedColumn, Index, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { AbstractEntity } from 'src/database/entites/abstract.entity';
import { ProvinceEntity } from './province.entity';
import { PropertyRentEntity } from 'src/api/property-rent/entity/property-rent.entity';
import { PropertySaleEntity } from 'src/api/property-sale/entity/property-sale.entity';

@Entity('WARDS')
export class WardEntity extends AbstractEntity {
  constructor(data?: Partial<WardEntity>) {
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

  @Column({ name: 'WARD_TYPE' })
  wardType: WardTypeEnum;

  @Column({ name: 'PROVINCE_ID' })
  provinceId: string;

  @ManyToOne(() => ProvinceEntity, (province) => province.wards)
  @JoinColumn({ name: 'PROVINCE_ID', referencedColumnName: 'id' })
  province: ProvinceEntity;

  @OneToMany(() => PropertyRentEntity, (propertyRent) => propertyRent.ward)
  propertyRents?: PropertyRentEntity[];

  @OneToMany(() => PropertySaleEntity, (propertySale) => propertySale.ward)
  propertySales?: PropertySaleEntity[];
}
