import { S3Client } from "@aws-sdk/client-s3";
import { HttpError } from "./errors";

/**
 * Resume files live in a single S3 bucket. Configuration comes from the
 * environment so the same code works with AWS S3 or any S3-compatible
 * endpoint (MinIO, R2, ...).
 *
 * Required:
 *   S3_BUCKET       - bucket that holds the resume PDFs
 *   AWS_REGION      - e.g. ap-south-1
 *
 * Optional:
 *   AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY - the SDK also reads these from
 *   the standard AWS credential chain (shared credentials file, IAM roles...)
 *   S3_ENDPOINT     - custom endpoint for S3-compatible providers
 */
export const S3_BUCKET = process.env.S3_BUCKET ?? "";
export const S3_REGION = process.env.AWS_REGION ?? "";

export function assertStorageConfigured() {
  const missing = [
    !S3_BUCKET && "S3_BUCKET",
    !S3_REGION && "AWS_REGION",
  ].filter(Boolean);

  if (missing.length) {
    throw new HttpError(
      503,
      `Resume storage is not configured. Set ${missing.join(" and ")} in backend/.env`,
    );
  }
}

let client: S3Client | undefined;

export function s3Client(): S3Client {
  assertStorageConfigured();
  if (!client) {
    client = new S3Client({
      region: S3_REGION,
      ...(process.env.S3_ENDPOINT
        ? {
            endpoint: process.env.S3_ENDPOINT,
            forcePathStyle: true,
          }
        : {}),
    });
  }
  return client;
}
