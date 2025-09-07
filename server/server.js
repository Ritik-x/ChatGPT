import express from "express";
import cookieParser from "cookie-parser";
import router from "./routes/auth.route.js";
import chatRouter from "./routes/chat.route.js";
import "dotenv/config";
import http from "http";
import { connectDB } from "./db/db.js";
import initServer from "./socket/socket.server.js";

const app = express();
app.use(express.json());
app.use(cookieParser());

// 👇 Instead of app.listen, create an HTTP server
const httpServer = http.createServer(app);

// Pass httpServer to Socket.IO
initServer(httpServer);

connectDB();

const port = 3000; // use 5000 for backend, React frontend ke liye 3000 rakho
httpServer.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

app.get("/", (req, res) => {
  res.send("Hello World");
});

app.use("/", router);
app.use("/", chatRouter);
