import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSocket } from '../context/SocketContext';
import { chatAPI } from '../services/api';
import Message from './Message';
import { Button, Form, Spinner, Container, Row, Col, Badge, Alert } from 'react-bootstrap';
import { SendFill, ArrowLeft, PersonCircle } from 'react-bootstrap-icons';
import { format } from 'date-fns';

const Chat = ({ conversation, currentUser, onBack, onConversationCreated }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [typingUsers, setTypingUsers] = useState([]);
    const [error, setError] = useState(null);
    const [conversationId, setConversationId] = useState(conversation?.id || null);
    const messagesEndRef = useRef(null);
    const { socket, isConnected, joinConversation, sendMessage, sendTyping } = useSocket();

    const otherUser = conversation?.otherUser;

    useEffect(() => {
        if (conversationId) {
            fetchMessages();
            joinConversation(conversationId);
        }

        // Socket event listeners
        const handleReceiveMessage = (message) => {
            if (message.conversation_id === conversationId) {
                setMessages(prev => [...prev, message]);
                scrollToBottom();
            }
        };

        const handleUserTyping = ({ userId, username, isTyping }) => {
            if (userId !== currentUser.id) {
                setTypingUsers(prev => {
                    if (isTyping) {
                        return [...prev.filter(u => u.id !== userId), { id: userId, username }];
                    } else {
                        return prev.filter(u => u.id !== userId);
                    }
                });
            }
        };

        const handleNewMessage = (data) => {
            if (data.conversationId === conversationId) {
                // Message already added via receive_message
            }
        };

        const handleMessageSent = (data) => {
            if (data.conversationId === conversationId) {
                // Message was successfully sent
                if (conversationId === null && data.conversationId) {
                    setConversationId(data.conversationId);
                    if (onConversationCreated) {
                        onConversationCreated(data.conversationId, otherUser);
                    }
                }
            }
        };

        const handleMessageError = (errorData) => {
            setError(`Failed to send message: ${errorData.error}`);
            setSending(false);
        };

        if (socket) {
            socket.on('receive_message', handleReceiveMessage);
            socket.on('user_typing', handleUserTyping);
            socket.on('new_message', handleNewMessage);
            socket.on('message_sent', handleMessageSent);
            socket.on('message_error', handleMessageError);
        }

        return () => {
            if (socket) {
                socket.off('receive_message', handleReceiveMessage);
                socket.off('user_typing', handleUserTyping);
                socket.off('new_message', handleNewMessage);
                socket.off('message_sent', handleMessageSent);
                socket.off('message_error', handleMessageError);
            }
        };
    }, [conversationId, currentUser.id, joinConversation, socket]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchMessages = async () => {
        if (!conversationId) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const response = await chatAPI.getMessages(conversationId);
            setMessages(response.data);
            setError(null);
        } catch (err) {
            console.error('Failed to fetch messages:', err);
            setError('Failed to load messages');
        } finally {
            setLoading(false);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || sending) return;

        try {
            setSending(true);
            setError(null);
            
            await sendMessage(
                conversationId,
                newMessage.trim(),
                otherUser.id
            );
            setNewMessage('');
            sendTyping(conversationId, false);
        } catch (err) {
            console.error('Failed to send message:', err);
            setError('Failed to send message');
        } finally {
            setSending(false);
        }
    };

    const handleTyping = useCallback((isTyping) => {
        if (conversationId) {
            sendTyping(conversationId, isTyping);
        }
    }, [conversationId, sendTyping]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (newMessage.trim()) {
                handleTyping(false);
            }
        }, 1000);

        return () => clearTimeout(timer);
    }, [newMessage, handleTyping]);

    const typingIndicator = typingUsers.length > 0 && (
        <div className="typing-indicator px-3 py-1">
            {typingUsers.map(user => (
                <span key={user.id} className="me-1">{user.username}</span>
            ))} is typing...
        </div>
    );

    if (!otherUser) {
        return (
            <Container fluid className="h-100 p-0">
                <div className="h-100 d-flex flex-column justify-content-center align-items-center">
                    <Alert variant="warning">No user selected for chat</Alert>
                    <Button onClick={onBack}>Go Back</Button>
                </div>
            </Container>
        );
    }

    return (
        <Container fluid className="h-100 p-0">
            <Row className="h-100">
                <Col className="h-100 d-flex flex-column p-0">
                    {/* Chat Header */}
                    <div className="chat-header p-3 border-bottom d-flex align-items-center">
                        <Button 
                            variant="link" 
                            className="me-2" 
                            onClick={onBack}
                            title="Back to conversations"
                        >
                            <ArrowLeft size={20} />
                        </Button>
                        <PersonCircle size={32} className="me-3" />
                        <div className="flex-grow-1">
                            <h5 className="mb-0">{otherUser.username}</h5>
                            {conversationId ? (
                                typingIndicator && !loading && (
                                    <small className="text-muted">{typingIndicator}</small>
                                )
                            ) : (
                                <small className="text-muted">Starting conversation...</small>
                            )}
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="messages-area flex-grow-1 p-3 overflow-auto">
                        {error && (
                            <Alert variant="danger" dismissible onClose={() => setError(null)}>
                                {error}
                            </Alert>
                        )}
                        
                        {loading ? (
                            <div className="text-center p-4">
                                <Spinner animation="border" />
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="text-center text-muted p-4">
                                <p>No messages yet. Start the conversation!</p>
                            </div>
                        ) : (
                            messages.map(message => (
                                <Message
                                    key={message.id}
                                    message={message}
                                    isOwnMessage={message.sender_id === currentUser.id}
                                />
                            ))
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Message Input */}
                    <div className="message-input p-3 border-top">
                        <Form onSubmit={handleSendMessage}>
                            <div className="d-flex gap-2">
                                <Form.Control
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => {
                                        setNewMessage(e.target.value);
                                        if (conversationId) {
                                            handleTyping(true);
                                        }
                                    }}
                                    placeholder="Type your message..."
                                    disabled={sending}
                                    onKeyPress={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSendMessage(e);
                                        }
                                    }}
                                />
                                <Button
                                    type="submit"
                                    variant="primary"
                                    disabled={!newMessage.trim() || sending || !isConnected}
                                >
                                    {sending ? (
                                        <Spinner size="sm" animation="border" />
                                    ) : (
                                        <SendFill />
                                    )}
                                </Button>
                            </div>
                        </Form>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default Chat;