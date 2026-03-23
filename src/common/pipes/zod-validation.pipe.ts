import { PipeTransform, BadRequestException } from '@nestjs/common';
import type { ZodTypeAny } from 'zod';

export class ZodValidationPipe implements PipeTransform {
  private schema: ZodTypeAny;

  constructor(schema: ZodTypeAny) {
    this.schema = schema;
  }

  transform(value: unknown) {
    try {
      const parsedValue = this.schema.parse(value);
      return parsedValue;
    } catch (error) {
      throw new BadRequestException('Validation failed', { cause: error });
    }
  }
}
