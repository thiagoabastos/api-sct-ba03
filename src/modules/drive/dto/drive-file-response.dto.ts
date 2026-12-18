export class DriveFileResponseDto {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  googleDriveFileId: string;
  webViewLink?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
