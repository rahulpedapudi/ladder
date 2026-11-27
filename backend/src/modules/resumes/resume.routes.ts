import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import multer from "multer";
import { HttpError } from "../../lib/errors";
import { MAX_RESUME_BYTES } from "./resume.service";
import {
  deleteResume,
  downloadResume,
  getResume,
  getResumes,
  patchResume,
  postResume,
} from "./resume.controller";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RESUME_BYTES },
  fileFilter: (_req, file, callback) => {
    const isPdf =
      file.mimetype === "application/pdf" &&
      file.originalname.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      callback(new HttpError(400, "Only PDF files are supported"));
      return;
    }
    callback(null, true);
  },
});

// Multer raises its own errors (file too large, missing field...). Convert
// them so the shared error handler reports them as client mistakes.
function uploadSingle(field: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    upload.single(field)(req, res, (error: unknown) => {
      if (error instanceof multer.MulterError) {
        next(
          new HttpError(
            400,
            error.code === "LIMIT_FILE_SIZE"
              ? "Resume PDFs are limited to 10 MB"
              : `Upload failed: ${error.message}`,
          ),
        );
        return;
      }
      next(error);
    });
  };
}

export const router = Router();

router.get("/", getResumes);
router.get("/:id/file", downloadResume);
router.get("/:id", getResume);
router.post("/", uploadSingle("file"), postResume);
router.patch("/:id", patchResume);
router.delete("/:id", deleteResume);
