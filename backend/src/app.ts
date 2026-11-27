import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { router as activityRouter } from "./modules/activities/activity.routes";
import { router as agentRouter } from "./modules/agent/agent.routes";
import { router as applicationRouter } from "./modules/applications/application.routes";
import { router as companyRouter } from "./modules/companies/company.routes";
import { router as contactRouter } from "./modules/contacts/contact.routes";
import { router as dashboardRouter } from "./modules/dashboard/dashboard.routes";
import { router as followUpRouter } from "./modules/follow-ups/follow-up.routes";
import { router as resumeRouter } from "./modules/resumes/resume.routes";
import { HttpError } from "./lib/errors";

const app: Express = express();

app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PATCH, DELETE, OPTIONS",
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }

  next();
});

app.use(express.json({ limit: "1mb" }));

app.use("/companies", companyRouter);
app.use("/applications", applicationRouter);
app.use("/contacts", contactRouter);
app.use("/activities", activityRouter);
app.use("/follow-ups", followUpRouter);
app.use("/resumes", resumeRouter);
app.use("/dashboard", dashboardRouter);
app.use("/agent", agentRouter);

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).send({ success: true, data: { status: "ok" } });
});

app.use((req: Request, res: Response) => {
  res
    .status(404)
    .send({ success: false, error: `No route for ${req.method} ${req.path}` });
});

app.use(
  (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof HttpError) {
      res.status(error.status).send({ success: false, error: error.message });
      return;
    }
    console.error("Unhandled error", error);
    res.status(500).send({ success: false, error: "Internal server error" });
  },
);

app.listen(3000, () => {
  console.log("Server Listening at Port 3000");
});
