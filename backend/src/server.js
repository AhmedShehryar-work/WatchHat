import http from "http";
import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

console.log(process.env.DATABASE_URI)

server.listen(PORT, () => {
  console.log(`WatchHat API running on port ${PORT}`);
});