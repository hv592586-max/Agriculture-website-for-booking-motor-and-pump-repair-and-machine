// const connectedUsers = {};

// module.exports = (io) => {
//   io.on("connection", (socket) => {
//     socket.on("register", (userId) => {
//       connectedUsers[userId] = socket.id;
//     });

//     // Typing indicator for chat
//     socket.on("typing", ({ toUserId, bookingId, isTyping }) => {
//       const socketId = connectedUsers[toUserId];
//       if (socketId) io.to(socketId).emit("typing", { bookingId, isTyping });
//     });

//     socket.on("disconnect", () => {
//       for (const [userId, socketId] of Object.entries(connectedUsers)) {
//         if (socketId === socket.id) {
//           delete connectedUsers[userId];
//           break;
//         }
//       }
//     });
//   });

//   io.sendToUser = (userId, event, data) => {
//     const socketId = connectedUsers[userId?.toString()];
//     if (socketId) io.to(socketId).emit(event, data);
//   };
// };
//     if (socketId) io.to(socketId).emit(event, data);
const connectedUsers = {};

module.exports = (io) => {
  io.on("connection", (socket) => {
    socket.on("register", (userId) => {
      connectedUsers[userId] = socket.id;
    });

    socket.on("typing", ({ toUserId, bookingId, isTyping }) => {
      const socketId = connectedUsers[toUserId];
      if (socketId) io.to(socketId).emit("typing", { bookingId, isTyping });
    });

    socket.on("disconnect", () => {
      for (const [userId, socketId] of Object.entries(connectedUsers)) {
        if (socketId === socket.id) {
          delete connectedUsers[userId];
          break;
        }
      }
    });
  });

  io.sendToUser = (userId, event, data) => {
    const socketId = connectedUsers[userId?.toString()];
    if (socketId) io.to(socketId).emit(event, data);
  };
};