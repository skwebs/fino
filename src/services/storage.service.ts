import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME;
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL; // e.g., https://pub-xxx.r2.dev or custom domain

const s3Client = new S3Client({
  region: "auto",
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID || "",
    secretAccessKey: R2_SECRET_ACCESS_KEY || "",
  },
});

export class StorageService {
  async uploadFile(file: File | Buffer, fileName: string, contentType: string) {
    if (!R2_BUCKET_NAME) throw new Error("R2_BUCKET_NAME is not defined");

    const key = `attachments/${Date.now()}-${fileName}`;
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      Body: file,
      ContentType: contentType,
    });

    await s3Client.send(command);

    return {
      key,
      url: `${R2_PUBLIC_URL}/${key}`,
    };
  }

  async deleteFile(key: string) {
    if (!R2_BUCKET_NAME) throw new Error("R2_BUCKET_NAME is not defined");

    const command = new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    });

    await s3Client.send(command);
  }

  // Optional: Generate a signed URL for direct client upload
  async getPresignedUploadUrl(fileName: string, contentType: string) {
    if (!R2_BUCKET_NAME) throw new Error("R2_BUCKET_NAME is not defined");

    const key = `attachments/${Date.now()}-${fileName}`;
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

    return {
      url,
      key,
      publicUrl: `${R2_PUBLIC_URL}/${key}`,
    };
  }
}
