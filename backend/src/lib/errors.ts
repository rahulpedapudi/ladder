import type { Response } from "express";

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

export function handleControllerError(
  res: Response,
  error: unknown,
  fallback = "Something went wrong",
) {
  if (error instanceof HttpError) {
    res.status(error.status).send({ success: false, error: error.message });
    return;
  }

  console.error(fallback, error);
  res.status(500).send({ success: false, error: fallback });
}
