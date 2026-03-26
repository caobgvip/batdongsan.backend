import { ApiProperty } from '@nestjs/swagger';

export class ApiResponseDto<T = any> {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 200 })
  code: number;

  @ApiProperty({ example: 'Operation completed successfully' })
  message: string;

  @ApiProperty()
  data?: T;

  constructor(success: boolean, code: number, message: string, data?: T) {
    this.success = success;
    this.code = code;
    this.message = message;
    this.data = data;
  }

  static success<T>(data: T, message: string = 'Success', code: number = 200): ApiResponseDto<T> {
    return new ApiResponseDto(true, code, message, data);
  }

  static error(message: string, code: number = 500): ApiResponseDto {
    return new ApiResponseDto(false, code, message, null);
  }
} 