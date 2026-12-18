import { Module } from '@nestjs/common';
import { DriveController } from './drive.controller';
import { DriveService } from './drive.service';
import { GoogleDriveProvider } from './drive.provider';
import { PrismaService } from '../../prisma/prisma.service';
import { GOOGLE_DRIVE_CLIENT } from './drive.constants';

@Module({
  controllers: [DriveController],
  providers: [DriveService, GoogleDriveProvider, PrismaService],
  exports: [DriveService, GOOGLE_DRIVE_CLIENT],
})
export class DriveModule {}
