import express from "express";
import { authUser } from "../middlewares/auth.middleware.js";
import { ChatController } from "../controllers/chat.controller.js";

const chatrouter = express.Router();

chatrouter.post("/chat", authUser, ChatController);

export default chatrouter;
