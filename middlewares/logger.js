import morgan from "morgan";
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";

// make logs folder if it didn't exist
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logsDir = path.join(__dirname, "../logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Create write stream for log file
const accessLogStream = fs.createWriteStream(
  path.join(logsDir, "access.log"),
  {flags: "a"}, // append mode
);

// Custom format with timestamp
morgan.token("timestamp", () => new Date().toISOString());
const logFormat = "[:timestamp] :method :url :status :response-time ms";

// development logging (print ke console)
export const devLogger = morgan("dev");

// production logging (save ke file)
export const prodLogger = morgan(logFormat, {stream: accessLogStream});
