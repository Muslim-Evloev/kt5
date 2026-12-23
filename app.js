import express from "express";
import cors from "cors";
import fileUpload from "express-fileupload";
import connectDB from "./src/config/db.js";
import userRoute from "./src/routes/userRoute.js";
import categoryRoute from "./src/routes/categoryRoute.js";
import projectRoute from "./src/routes/projectRoute.js";

const app = express();
const PORT = 9000;

app.use(cors());
app.use(express.json());
app.use(fileUpload({}));
app.use(express.static("static"));

app.use("/api", userRoute);
app.use("/api", categoryRoute);
app.use("/api", projectRoute);

const start = async () => {
  await connectDB();
  app.listen(PORT, () => console.log(`Сервер запущен на порту ${PORT}`));
};

start();
