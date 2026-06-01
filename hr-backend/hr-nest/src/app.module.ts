import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { LeaveCalendarModule } from './leave-calendar/leave-calendar.module';

@Module({
  imports: [
    // Load .env globally — all modules can inject ConfigService
    ConfigModule.forRoot({ isGlobal: true }),

    PrismaModule,

    // Feature modules
    LeaveCalendarModule,
  ],
})
export class AppModule {}
