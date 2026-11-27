import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { and, desc, eq, getTableColumns, sql } from "drizzle-orm";
import type { Readable } from "node:stream";
import { db } from "../../db/db";
import { applicationTable } from "../../db/schemas/application";
import { resumeTable } from "../../db/schemas/resume";
import { HttpError } from "../../lib/errors";
import { assertStorageConfigured, s3Client, S3_BUCKET } from "../../lib/storage";
import { optionalString, requireBody } from "../../lib/values";

export const MAX_RESUME_BYTES = 10 * 1024 * 1024;

export type ResumeView = typeof resumeTable.$inferSelect & {
  usageCount: number;
};

export type ResumeFile = {
  fileName: string;
  body: Readable;
  sizeBytes: number;
};

function selection() {
  return {
    ...getTableColumns(resumeTable),
    usageCount: sql<number>`(
      SELECT count(*) FROM ${applicationTable}
      WHERE ${applicationTable.resumeId} = ${resumeTable.id}
    )`.as("usage_count"),
  };
}

export async function getAllResumes(): Promise<ResumeView[]> {
  return db.select(selection()).from(resumeTable).orderBy(desc(resumeTable.createdAt));
}

export async function getResumeById(id: string) {
  const [resume] = await db
    .select(selection())
    .from(resumeTable)
    .where(eq(resumeTable.id, id))
    .limit(1);

  if (!resume) throw new HttpError(404, "Resume not found");
  return resume;
}

export async function ensureResumeExists(resumeId: string) {
  const [resume] = await db
    .select({ id: resumeTable.id })
    .from(resumeTable)
    .where(eq(resumeTable.id, resumeId))
    .limit(1);

  if (!resume) throw new HttpError(400, "Unknown resumeId");
}

export async function insertResume(file: {
  buffer: Buffer;
  originalName: string;
  size: number;
}, body: unknown) {
  assertStorageConfigured();
  const input = requireBody(body);

  const label =
    optionalString(input.label, "label") ??
    file.originalName.replace(/\.pdf$/i, "");
  const storageKey = `resumes/${crypto.randomUUID()}.pdf`;

  await s3Client().send(
    new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: storageKey,
      Body: file.buffer,
      ContentType: "application/pdf",
      ContentLength: file.size,
    }),
  );

  const [inserted] = await db
    .insert(resumeTable)
    .values({
      label,
      fileName: file.originalName,
      storageKey,
      sizeBytes: file.size,
      notes: optionalString(input.notes, "notes"),
    })
    .returning({ id: resumeTable.id });

  return inserted!.id;
}

export async function updateResume(id: string, body: unknown) {
  const input = requireBody(body);
  await getResumeById(id);
  const changes: Partial<typeof resumeTable.$inferInsert> = {};

  if ("label" in input) changes.label = requiredLabel(input.label);
  if ("notes" in input) changes.notes = optionalString(input.notes, "notes");

  if (Object.keys(changes).length > 0) {
    await db.update(resumeTable).set(changes).where(eq(resumeTable.id, id));
  }

  return getResumeById(id);
}

function requiredLabel(value: unknown): string {
  const label = optionalString(value, "label");
  if (!label) throw new HttpError(400, "label is required");
  return label;
}

export async function getResumeFile(id: string): Promise<ResumeFile> {
  const resume = await getResumeById(id);

  try {
    const object = await s3Client().send(
      new GetObjectCommand({ Bucket: S3_BUCKET, Key: resume.storageKey }),
    );
    if (!object.Body) throw new Error("empty S3 response body");
    return {
      fileName: resume.fileName,
      body: object.Body as Readable,
      sizeBytes: resume.sizeBytes,
    };
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(
      404,
      "Resume file could not be fetched from storage. It may have been removed from the bucket.",
    );
  }
}

export async function removeResume(id: string) {
  assertStorageConfigured();
  const resume = await getResumeById(id);

  await s3Client().send(
    new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: resume.storageKey }),
  );

  await db.delete(resumeTable).where(eq(resumeTable.id, id));

  return resume.id;
}

export async function countApplicationsUsing(resumeId: string) {
  const [row] = await db
    .select({ count: sql<number>`count(*)` })
    .from(applicationTable)
    .where(and(eq(applicationTable.resumeId, resumeId)));
  return Number(row?.count ?? 0);
}
