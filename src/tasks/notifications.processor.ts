import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

export interface NotificationJobData {
  taskId: string;
  taskTitle: string;
  message: string;
}

@Processor('notifications')
export class NotificationsProcessor extends WorkerHost {
  async process(job: Job<NotificationJobData, any, string>): Promise<any> {
    console.log(`[Worker] Started processing job: ${job.name} (ID: ${job.id})`);

    switch (job.name) {
      case 'send-email':
        console.log(`Sending email for Task: ${job.data.taskTitle}`);

        await new Promise((resolve) => setTimeout(resolve, 2000));
        console.log('Email sent successfully!');
        break;

      default:
        console.log('Unknown job name');
    }

    return {};
  }
}
