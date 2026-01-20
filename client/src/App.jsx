import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Auth from './components/Auth';
import UserList from './components/UserList';
import Chat from './components/Chat';
import { chatAPI } from './services/api';
import { Container, Row, Col, Button, ListGroup, Spinner, Badge } from 'react-bootstrap';
import { PersonCircle, ChatLeftText, BoxArrowRight } from 'react-bootstrap-icons';
import './styles/chat.css';

const App = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('conversations'); // 'conversations' or 'new-chat'

    useEffect(() => {
        if (isAuthenticated) {
            fetchConversations();
        }
    }, [isAuthenticated]);

    const fetchConversations = async () => {
        try {
            const response = await chatAPI.getConversations();
            setConversations(response.data);
        } catch (error) {
            console.error('Failed to fetch conversations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateConversation = async (userId) => {
        try {
            const response = await chatAPI.startConversation(userId);
            const newConversation = response.data;
            
            // Check if conversation already exists
            const exists = conversations.find(c => c.id === newConversation.id);
            if (!exists) {
                setConversations(prev => [newConversation, ...prev]);
            }
            
            setSelectedConversation(newConversation);
            setView('chat');
        } catch (error) {
            console.error('Failed to create conversation:', error);
        }
    };

    const handleSelectConversation = (conversation) => {
        setSelectedConversation(conversation);
        setView('chat');
    };

    const handleBack = () => {
        setSelectedConversation(null);
        setView('conversations');
        fetchConversations();
    };

    if (!isAuthenticated) {
        return <Auth />;
    }

    return (
        <SocketProvider>
            <Container fluid className="chat-container p-0">
                <Row className="h-100 m-0">
                    {/* Sidebar */}
                    <Col md={4} className="conversations-sidebar p-0">
                        <div className="sidebar-header p-3 border-bottom d-flex justify-content-between align-items-center">
                            <div className="d-flex align-items-center">
                                <PersonCircle size={32} className="me-2" />
                                <div>
                                    <h6 className="mb-0">{user.username}</h6>
                                    <small className="text-muted">{user.email}</small>
                                </div>
                            </div>
                            <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={logout}
                                title="Logout"
                            >
                                <BoxArrowRight />
                            </Button>
                        </div>

                        <div className="p-3 border-bottom">
                            <Button
                                variant="outline-primary"
                                className="w-100"
                                onClick={() => setView(view === 'new-chat' ? 'conversations' : 'new-chat')}
                            >
                                {view === 'new-chat' ? 'View Conversations' : 'New Chat'}
                            </Button>
                        </div>

                        {view === 'conversations' ? (
                            <div className="conversations-list">
                                <h6 className="p-3 mb-0 border-bottom">Conversations</h6>
                                {loading ? (
                                    <div className="text-center p-4">
                                        <Spinner animation="border" />
                                    </div>
                                ) : conversations.length === 0 ? (
                                    <div className="text-center text-muted p-4">
                                        <p>No conversations yet. Start a new chat!</p>
                                    </div>
                                ) : (
                                    <ListGroup variant="flush">
                                        {conversations.map(conv => (
                                            <ListGroup.Item
                                                key={conv.id}
                                                action
                                                active={selectedConversation?.id === conv.id}
                                                onClick={() => handleSelectConversation(conv)}
                                                className="user-list-item"
                                            >
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <div>
                                                        <strong>{conv.otherUser.username}</strong>
                                                        {conv.lastMessage && (
                                                            <div className="text-truncate text-muted small">
                                                                {conv.lastMessage}
                                                            </div>
                                                        )}
                                                    </div>
                                                    {conv.lastMessageTime && (
                                                        <small className="text-muted">
                                                            {new Date(conv.lastMessageTime).toLocaleDateString()}
                                                        </small>
                                                    )}
                                                </div>
                                            </ListGroup.Item>
                                        ))}
                                    </ListGroup>
                                )}
                            </div>
                        ) : (
                            <UserList
                                onSelectUser={(user) => {
                                    const existingConv = conversations.find(
                                        c => c.otherUser.id === user.id
                                    );
                                    if (existingConv) {
                                        handleSelectConversation(existingConv);
                                    } else {
                                        setSelectedConversation({
                                            otherUser: user,
                                            id: null
                                        });
                                        setView('chat');
                                    }
                                }}
                                onCreateConversation={handleCreateConversation}
                            />
                        )}
                    </Col>

                    {/* Main Chat Area */}
                    <Col md={8} className="chat-area p-0">
                        {selectedConversation ? (
                            <Chat
                                conversation={selectedConversation}
                                currentUser={user}
                                onBack={handleBack}
                            />
                        ) : (
                            <div className="h-100 d-flex flex-column justify-content-center align-items-center">
                                <ChatLeftText size={64} className="text-muted mb-3" />
                                <h4 className="text-muted">Select a conversation</h4>
                                <p className="text-muted">or start a new chat</p>
                            </div>
                        )}
                    </Col>
                </Row>
            </Container>
        </SocketProvider>
    );
};

export default App;