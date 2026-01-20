import React, { createContext, useContext, useEffect, useState } from 'react';
import { initializeSocket, disconnectSocket, getSocket } from '../services/socket';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token && !socket) {
            const socketInstance = initializeSocket(token);
            setSocket(socketInstance);

            socketInstance.on('connect', () => {
                console.log('Socket connected');
                setIsConnected(true);
            });

            socketInstance.on('disconnect', () => {
                console.log('Socket disconnected');
                setIsConnected(false);
            });

            socketInstance.on('connect_error', (error) => {
                console.error('Socket connection error:', error);
            });
        }

        return () => {
            if (socket) {
                disconnectSocket();
                setSocket(null);
            }
        };
    }, []);

    const joinConversation = (conversationId) => {
        if (socket && isConnected) {
            socket.emit('join_conversation', conversationId);
        }
    };

    const sendMessage = (conversationId, content, receiverId) => {
        if (socket && isConnected) {
            socket.emit('send_message', { conversationId, content, receiverId });
        }
    };

    const sendTyping = (conversationId, isTyping) => {
        if (socket && isConnected) {
            socket.emit('typing', { conversationId, isTyping });
        }
    };

    const markAsRead = (messageId) => {
        if (socket && isConnected) {
            socket.emit('mark_as_read', messageId);
        }
    };

    const value = {
        socket,
        isConnected,
        joinConversation,
        sendMessage,
        sendTyping,
        markAsRead
    };

    return (
        <SocketContext.Provider value={value}>
            {children}
        </SocketContext.Provider>
    );
};