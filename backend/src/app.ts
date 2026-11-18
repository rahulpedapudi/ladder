import express, { type Express, type Request, type Response } from "express";
import { router as companyRouter } from "./modules/companies/company.routes";
import { router as applicationRouter } from "./modules/applications/application.routes";
const app: Express = express();

app.use(express.json());

app.use("/companies", companyRouter);
app.use("/applications", applicationRouter);

app.get("/health", (req: Request, res: Response) => {
  res.status(200).send({ message: "healthy" });
});

app.listen(3000, () => {
  console.log("Server Listening at Port 3000");
});
