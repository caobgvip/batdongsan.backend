export enum StatusEnum {
  PENDING = -1,
  ACTIVE = 1,
  INACTIVE = 2,
  DELETED = 3,
}

export const StatusMap = {
  [StatusEnum.PENDING]: {
    value: StatusEnum.PENDING,
    text: 'Đang chờ duyệt',
  },
  [StatusEnum.ACTIVE]: {
    value: StatusEnum.ACTIVE,
    text: 'Hoạt động',
  },
  [StatusEnum.INACTIVE]: {
    value: StatusEnum.INACTIVE,
    text: 'Ngừng hoạt động',
  },
  [StatusEnum.DELETED]: {
    value: StatusEnum.DELETED,
    text: 'Đã xóa',
  },
};

export enum ProvinceTypeEnum {
  PROVINCE = 1,
  CITY = 2,
}

export const ProvinceTypeEnumMap = {
  [ProvinceTypeEnum.PROVINCE]: {
    value: ProvinceTypeEnum.PROVINCE,
    text: 'Tỉnh',
  },
  [ProvinceTypeEnum.CITY]: {
    value: ProvinceTypeEnum.CITY,
    text: 'Thành phố trung ương',
  },
};

export enum WardTypeEnum {
  COMMUNE = 1,
  WARD = 2,
}

export const WardTypeEnumMap = {
  [WardTypeEnum.COMMUNE]: {
    value: WardTypeEnum.COMMUNE,
    text: 'Xã',
  },
  [WardTypeEnum.WARD]: {
    value: WardTypeEnum.WARD,
    text: 'Phường',
  },
};

export enum CategoryPropertyEnum {
  LAND = 1,
  HOUSE = 2,
  APARTMENT = 3,
}

export const CategoryPropertySaleMap = {
  [CategoryPropertyEnum.LAND]: {
    value: CategoryPropertyEnum.LAND,
    text: 'Đất',
  },
  [CategoryPropertyEnum.HOUSE]: {
    value: CategoryPropertyEnum.HOUSE,
    text: 'Nhà đất',
  },
  [CategoryPropertyEnum.APARTMENT]: {
    value: CategoryPropertyEnum.APARTMENT,
    text: 'Chung cư',
  },
};

export enum PostStatusEnum {
  DRAFT = 1,
  PUBLISHED = 2,
  DELETED = 3,
}

export const PostStatusEnumMap = {
  [PostStatusEnum.DRAFT]: {
    value: PostStatusEnum.DRAFT,
    text: 'Bản nháp',
  },
  [PostStatusEnum.PUBLISHED]: {
    value: PostStatusEnum.PUBLISHED,
    text: 'Đã xuất bản',
  },
  [PostStatusEnum.DELETED]: {
    value: PostStatusEnum.DELETED,
    text: 'Đã xóa',
  },
};

export enum MessageTypeEnum {
  TEXT = 1,
  IMAGE = 2,
  FILE = 3,
}

export const MessageTypeEnumMap = {
  [MessageTypeEnum.TEXT]: {
    value: MessageTypeEnum.TEXT,
    text: 'Văn bản',
  },
  [MessageTypeEnum.IMAGE]: {
    value: MessageTypeEnum.IMAGE,
    text: 'Hình ảnh',
  },
  [MessageTypeEnum.FILE]: {
    value: MessageTypeEnum.FILE,
    text: 'Tệp đính kèm',
  },
};

export enum MessageStatusEnum {
  SENT = 1,
  DELETED = 2,
}

export const MessageStatusEnumMap = {
  [MessageStatusEnum.SENT]: {
    value: MessageStatusEnum.SENT,
    text: 'Đã gửi',
  },
  [MessageStatusEnum.DELETED]: {
    value: MessageStatusEnum.DELETED,
    text: 'Đã xóa',
  },
};
