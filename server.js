import "dotenv/config";
import express from "express";
import productRoutes from "./routes/productRoutes.js";
import cors from "cors";
import connectDB from "./config/database.js";
import {errorHandler} from "./middlewares/errorHandler.js";
import {devLogger, prodLogger} from "./middlewares/logger.js";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import path from "path";
import {fileURLToPath} from "url";
import helmet from "helmet";
import {apiLimiter} from "./middlewares/rateLimiter.js";
import authRoutes from "./routes/authRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

const app = express(); // instance aplikasi express baru
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(helmet()); // enable all default protections
const swaggerDocument = YAML.load(path.join(__dirname, "swagger.yaml"));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
console.log("API Docs: http://localhost:3000/api-docs");
app.use(express.json()); // middleware agar server bisa membaca data dikirim lewat client dalam format JSON
app.use(cors()); // Enable CORS (biar frontend di domain lain bisa akses)
connectDB(); // Connect to database

if (process.env.NODE_ENV === "development") {
  app.use(devLogger);
} else {
  app.use(prodLogger);
} // HTTP request logger (biar keliatan siapa aja yang akses API)

// mount routes
app.use("/api/", apiLimiter);
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/payment", paymentRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
