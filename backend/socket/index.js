const { Server } = require('socket.io');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Join user-specific room for order updates
    socket.on('join_user_room', (userId) => {
      socket.join(`user_${userId}`);
      console.log(`User ${userId} joined room`);
    });

    // Join delivery partner room
    socket.on('join_delivery_room', (deliveryId) => {
      socket.join(`delivery_${deliveryId}`);
      console.log(`Delivery partner ${deliveryId} joined room`);
    });

    // Join admin room
    socket.on('join_admin_room', () => {
      socket.join('admin_room');
      console.log('Admin joined room');
    });

    // Delivery partner location update
    socket.on('update_location', (data) => {
      const { orderId, lat, lng } = data;
      io.to(`order_${orderId}`).emit('location_updated', { orderId, lat, lng });
    });

    // Track specific order
    socket.on('track_order', (orderId) => {
      socket.join(`order_${orderId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

// Emit order status update to relevant rooms
const emitOrderUpdate = (orderId, userId, statusData) => {
  if (io) {
    io.to(`user_${userId}`).emit('order_status_updated', { orderId, ...statusData });
    io.to(`order_${orderId}`).emit('order_status_updated', { orderId, ...statusData });
    io.to('admin_room').emit('order_status_updated', { orderId, ...statusData });
  }
};

// Emit new order notification to admin
const emitNewOrder = (orderData) => {
  if (io) {
    io.to('admin_room').emit('new_order', orderData);
  }
};

module.exports = { initSocket, emitOrderUpdate, emitNewOrder };
