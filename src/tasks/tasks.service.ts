import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { type CreateTaskDto } from './dto/create-task.dto';
import { type UpdateTaskDto } from './dto/update-task.dto';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DB_CONNECTION } from 'src/database/database.module';
import { tasks } from './tasks.schema';
import { eq } from 'drizzle-orm';
import Redis from 'ioredis';
import { REDIS_CONNECTION } from 'src/redis/redis.module';
import { Task } from './entities/task.entity';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';

@Injectable()
export class TasksService {
  private readonly CACHE_KEY = 'tasks:all';

  constructor(
    @Inject(DB_CONNECTION) private readonly db: NodePgDatabase,
    @Inject(REDIS_CONNECTION) private readonly redis: Redis,
    @InjectQueue('notifications') private readonly notificationsQueue: Queue,
  ) {}

  async create(createTaskDto: CreateTaskDto) {
    const newTasks = await this.db
      .insert(tasks)
      .values(createTaskDto)
      .returning();

    await this.redis.del(this.CACHE_KEY);
    const newTask = newTasks[0];

    await this.notificationsQueue.add('send-email', {
      taskId: newTask.id,
      taskTitle: newTask.title,
      message: 'New task was created!',
    });

    return newTask;
  }

  async findAll() {
    const cachedTasks = await this.redis.get(this.CACHE_KEY);

    if (cachedTasks) {
      // console.log('Data fetched from REDIS CACHE');
      return JSON.parse(cachedTasks) as Task[];
    }

    // console.log('Data fetched from POSTGRES DB');
    const allTasks = await this.db.select().from(tasks);

    await this.redis.set(this.CACHE_KEY, JSON.stringify(allTasks), 'EX', 3600);

    return allTasks;
  }

  async findOne(id: string) {
    const result = await this.db.select().from(tasks).where(eq(tasks.id, id));

    if (result.length === 0) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    return result[0];
  }

  async toggle(id: string) {
    const task = await this.findOne(id);

    const newStatus = !task.isCompleted;

    return await this.update(id, { isCompleted: newStatus });
  }

  async update(id: string, updateTaskDto: UpdateTaskDto) {
    const updatedTasks = await this.db
      .update(tasks)
      .set(updateTaskDto)
      .where(eq(tasks.id, id))
      .returning();

    if (updatedTasks.length === 0) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    await this.redis.del(this.CACHE_KEY);
    return updatedTasks[0];
  }

  async remove(id: string) {
    const deletedTasks = await this.db
      .delete(tasks)
      .where(eq(tasks.id, id))
      .returning();

    if (deletedTasks.length === 0) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
    await this.redis.del(this.CACHE_KEY);
    return deletedTasks[0];
  }
}
