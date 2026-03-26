export type JwtPayloadType = {
  id: string;
  email: string;
  fullname: string;
  phone: string;
  roleId: string;
  sessionId: string;
  iat: number;
  exp: number;
};

// Type cho thông tin user từ JWT payload
export type UserInfo = {
  id: string;
  email: string;
  fullname: string;
  phone: string;
  roleId: string;
};
