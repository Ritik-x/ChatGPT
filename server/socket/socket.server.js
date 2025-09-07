import { Server } from "socket.io";

const initServer = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: "http://localhost:3000", // apne frontend ka origin yahan specify kar sakte ho
    },
  });

  io.on("connection", (socket) => {
    console.log("New connection:", socket.id);

    // Example: listen to a custom event
    socket.on("message", (data) => {
      console.log("Message received:", data);
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });
};

export default initServer;
