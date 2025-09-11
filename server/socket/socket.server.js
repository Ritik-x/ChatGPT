import { Server } from "socket.io";
import cookie from "cookie";
import jwt from "jsonwebtoken";
import Usermodel from "../models/user.model.js";
// import generateResponse from "../service/ai.service.js";
import messageModel from "../models/message.model.js";
import mongoose from "mongoose";
import { response, text } from "express";
// imports { createMemory } from "../service/pinconevector.service.js";
import { createMemory, queryMemory } from "../service/pinconevector.service.js";
import { generateResponse, generateVectors } from "../service/ai.service.js";
import { chat } from "@pinecone-database/pinecone/dist/assistant/data/chat.js";

const initServer = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: "http://localhost:3000", // frontend origin
      credentials: true, // cookies allow karne ke liye
    },
  });

  // Middleware for auth

  io.use(async (socket, next) => {
    try {
      const rawCookieHeader = socket.handshake?.headers?.cookie || "";
      const cookies = rawCookieHeader ? cookie.parse(rawCookieHeader) : {};

      // Accept token from:
      // 1) cookie named `token`
      // 2) raw cookie header without name (if no '=')
      // 3) handshake.auth.token
      const tokenFromCookie = cookies.token;
      const tokenFromRaw =
        rawCookieHeader && !rawCookieHeader.includes("=")
          ? rawCookieHeader
          : undefined;
      const tokenFromAuth = socket.handshake?.auth?.token;
      const token = tokenFromCookie || tokenFromRaw || tokenFromAuth;

      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await Usermodel.findById(decoded.id);
        if (user) {
          socket.user = user;
        }
      }

      // Permissive: do not block connection if no/invalid token
      next();
    } catch (err) {
      console.error("Socket auth error:", err.message);
      next();
    }
  });

  // Connection events
  io.on("connection", (socket) => {
    console.log("New connection:", socket.id);

    // socket.id, "User:", socket.user.email

    // ✅ async handler chahiye kyunki andar await use ho raha hai
    socket.on("ai-message", async (data) => {
      try {
        // socket.user.email,
        console.log("Message from", ":", data);
        const chatId = mongoose.Types.ObjectId.isValid(data?.chat)
          ? data.chat
          : undefined;

        const message = await messageModel.create({
          ...(chatId ? { chat: chatId } : {}),
          user: socket.user._id,
          content: data.content,
          role: "user",
        });

        const chatHistory = await messageModel
          .find({
            chat: chatId,
          })
          .sort({ createdAt: 1 })
          .limit(50);

        console.log(
          chatHistory.map((i) => {
            return {
              role: i.role,
              parts: [{ text: i.content }],
            };
          })
        );

        const vectors = await generateVectors(data.content);
        console.log(vectors);

        const memory = await queryMemory({
          queryVector: vectors,
          limit: 2,
          metaData: {},
        });
        console.log(memory);

        await createMemory({
          vectors,
          messageID: message._id,
          metaData: {
            chat: data.chat,
            user: socket.user._id,
            text: data.content,
          },
        });
        // AI se response nikalna
        const response = await generateResponse(
          data.content,
          chatHistory.map((i) => {
            return {
              role: i.role === "user" ? "user" : "model",
              parts: [{ text: i.content }],
            };
          })
        );

        console.log(response);
        const responseMessage = await messageModel.create({
          ...(chatId ? { chat: chatId } : {}),
          user: socket.user._id,
          // content: data.content,
          content: response,
          role: "model",
        });

        const responseVectors = await generateVectors(response);

        await createMemory({
          vectors: responseVectors,
          messageID: responseMessage._id,
          metaData: {
            chat: data.chat,
            user: socket.user._id,
            text: response,
          },
        });

        // ✅ object emit karna hamesha {} ke andar hota hai
        socket.emit("ai-response", {
          content: response,
          chat: data.chat,
        });
      } catch (err) {
        console.error("AI error:", err.message);
        socket.emit("ai-response", {
          content: "AI service error, please try again later.",
          chat: data.chat,
        });
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.user?.email || socket.id);
    });
  });

  return io;
};

export default initServer;
