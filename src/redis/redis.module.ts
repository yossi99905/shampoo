import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export const REDIS_CONNECTION = 'REDIS_CONNECTION';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CONNECTION,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redisInstance = new Redis({
          host: configService.get<string>('REDIS_HOST') || 'localhost',
          port: configService.get<number>('REDIS_PORT') || 6379,
          password: configService.get<string>('REDIS_PASSWORD'),
        });

        redisInstance.on('connect', () => {
          console.log('Redis connection established successfully');
        });

        redisInstance.on('error', (error) => {
          console.error('Failed to connect to Redis', error);
        });

        return redisInstance;
      },
    },
  ],
  exports: [REDIS_CONNECTION],
})
export class RedisModule {}
