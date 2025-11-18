import { DocumentStatus } from "@prisma/client";

export interface IFileMetadata {
  userId: string;

  cloudinaryPublicId: string;
  cloudinaryUrl: string;

  fileName?: string | null;
  mimeType?: string | null;
  fileSize?: number | null;
  pageCount?: number | null;

  status: DocumentStatus;

  chunkCount: number;
  vectorIds: string[];

  errorMessage?: string | null;
}
