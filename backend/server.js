const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Import routes
const geminiRoutes = require('./routes/gemini');

// Routes
app.use('/api/gemini', geminiRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Voice Chat Backend is running' });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });

  // Handle voice chat events
  socket.on('startVoiceChat', (data) => {
    console.log('Starting voice chat for:', socket.id);
    socket.emit('voiceChatStarted', { status: 'success' });
  });

  socket.on('voiceInput', (data) => {
    console.log('Received voice input from:', socket.id);
    // This will be handled by the Gemini API integration
    socket.emit('processingVoice', { status: 'processing' });
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`🚀 Voice Chat Backend running on port ${PORT}`);
  console.log(`📱 Frontend will be available at ${process.env.CORS_ORIGIN || 'http://localhost:3000'}`);
  console.log(`🔌 Socket.IO server is running`);
});

module.exports = { app, server, io };
