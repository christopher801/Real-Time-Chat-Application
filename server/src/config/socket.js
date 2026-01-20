const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');

const configureSocket = (server) => {
    const io = socketIO(server, {
        cors: {
            origin: process.env.CLIENT_URL || 'http://localhost:3000',
            methods: ['GET', 'POST']
        }
    });

    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;
            if (!token) {
                return next(new Error('Authentication error'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.userId);

            if (!user) {
                return next(new Error('User not found'));
            }

            socket.userId = user.id;
            socket.username = user.username;
            next();
        } catch (error) {
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.username} (${socket.userId})`);

        // Join user's personal room
        socket.join(`user_${socket.userId}`);

        // Handle joining conversation room
        socket.on('join_conversation', (conversationId) => {
            socket.leaveAll();
            socket.join(`conversation_${conversationId}`);
            socket.join(`user_${socket.userId}`);
        });

        // Handle sending message
        socket.on('send_message', async (data) => {
            try {
                let { conversationId, content, receiverId } = data;

                // If conversationId is null or undefined, create a conversation first
                if (!conversationId && receiverId) {
                    const conversation = await Conversation.findOrCreate(socket.userId, receiverId);
                    conversationId = conversation.id;
                }

                if (!conversationId) {
                    throw new Error('Conversation ID is required');
                }

                // Verify conversation exists
                const conversation = await Conversation.getConversationBetween(socket.userId, receiverId);
                if (!conversation) {
                    throw new Error('Conversation not found');
                }

                // Save message to database
                const message = await Message.create(conversationId, socket.userId, content);

                // Add sender info to message
                const messageWithSender = {
                    ...message,
                    sender_username: socket.username
                };

                // Emit to conversation room
                io.to(`conversation_${conversationId}`).emit('receive_message', messageWithSender);

                // Emit new message notification to receiver
                io.to(`user_${receiverId}`).emit('new_message', {
                    conversationId,
                    message: messageWithSender,
                    sender: {
                        id: socket.userId,
                        username: socket.username
                    }
                });

                // Return success with conversationId (in case it was created)
                socket.emit('message_sent', {
                    conversationId,
                    message: messageWithSender
                });
            } catch (error) {
                console.error('Error sending message:', error);
                socket.emit('message_error', {
                    error: error.message,
                    conversationId: data.conversationId
                });
            }
        });

        // Handle typing indicator
        socket.on('typing', (data) => {
            const { conversationId, isTyping } = data;
            socket.to(`conversation_${conversationId}`).emit('user_typing', {
                userId: socket.userId,
                username: socket.username,
                isTyping
            });
        });

        // Handle message read
        socket.on('mark_as_read', async (messageId) => {
            try {
                await Message.markAsRead(messageId);
            } catch (error) {
                console.error('Error marking message as read:', error);
            }
        });

        // Handle direct conversation request
        socket.on('start_conversation', async (receiverId) => {
            try {
                if (socket.userId === receiverId) {
                    socket.emit('conversation_error', {
                        error: 'Cannot start conversation with yourself'
                    });
                    return;
                }

                const conversation = await Conversation.findOrCreate(socket.userId, receiverId);
                const receiver = await User.findById(receiverId);

                socket.emit('conversation_started', {
                    conversationId: conversation.id,
                    otherUser: {
                        id: receiver.id,
                        username: receiver.username
                    }
                });

                // Notify the other user if they're online
                io.to(`user_${receiverId}`).emit('conversation_invite', {
                    conversationId: conversation.id,
                    sender: {
                        id: socket.userId,
                        username: socket.username
                    }
                });
            } catch (error) {
                console.error('Error starting conversation:', error);
                socket.emit('conversation_error', {
                    error: 'Failed to start conversation'
                });
            }
        });

        // Handle disconnect
        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.username}`);
        });
    });

    return io;
};

module.exports = configureSocket;