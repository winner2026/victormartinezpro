import { prisma } from '@/infrastructure/db/client';

let imagesTableEnsured = false;

export async function ensureBlogImagesTable(): Promise<void> {
  if (imagesTableEnsured) return;

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "blog_images" (
      "id" TEXT NOT NULL,
      "filename" TEXT NOT NULL,
      "mime_type" TEXT NOT NULL,
      "data" BYTEA NOT NULL,
      "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "blog_images_pkey" PRIMARY KEY ("id")
    );
  `);

  imagesTableEnsured = true;
}

export async function saveBlogImage(params: {
  id: string;
  filename: string;
  mimeType: string;
  data: Buffer;
}): Promise<void> {
  await ensureBlogImagesTable();
  await prisma.$executeRaw`
    INSERT INTO "blog_images" ("id", "filename", "mime_type", "data")
    VALUES (${params.id}, ${params.filename}, ${params.mimeType}, ${params.data})
  `;
}

export async function getBlogImageById(id: string): Promise<{
  filename: string;
  mimeType: string;
  data: Buffer;
} | null> {
  await ensureBlogImagesTable();
  const rows = await prisma.$queryRaw<
    Array<{ filename: string; mime_type: string; data: Uint8Array }>
  >`
    SELECT "filename", "mime_type", "data"
    FROM "blog_images"
    WHERE "id" = ${id}
    LIMIT 1
  `;

  const row = rows[0];
  if (!row) return null;

  return {
    filename: row.filename,
    mimeType: row.mime_type,
    data: Buffer.from(row.data),
  };
}
