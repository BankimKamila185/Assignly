import { Server, Socket } from 'socket.io';

export const setupSocket = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log('User connected:', socket.id);

    socket.on('join_board', (boardId: string) => {
      socket.join(boardId);
      console.log(`User ${socket.id} joined board ${boardId}`);
    });

    socket.on('task:create', (data) => {
      socket.to(data.boardId).emit('task:created', data);
    });

    socket.on('task:move', (data) => {
      socket.to(data.boardId).emit('task:updated', data);
    });

    socket.on('task:delete', (data) => {
      socket.to(data.boardId).emit('task:deleted', data);
    });

    socket.on('board:update', (data) => {
      socket.to(data.id || data._id).emit('board:updated', data);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
};
