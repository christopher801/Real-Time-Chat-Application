import React, { useState, useEffect } from 'react';
import { chatAPI } from '../services/api';
import { ListGroup, FormControl, Button, Spinner, Badge } from 'react-bootstrap';
import { PersonFill } from 'react-bootstrap-icons';

const UserList = ({ onSelectUser, onCreateConversation }) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await chatAPI.getUsers();
            setUsers(response.data);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleStartChat = (userId) => {
        onCreateConversation(userId);
    };

    if (loading) {
        return (
            <div className="text-center p-4">
                <Spinner animation="border" />
            </div>
        );
    }

    return (
        <div className="user-list">
            <div className="p-3 border-bottom">
                <FormControl
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            
            <ListGroup variant="flush">
                {filteredUsers.map(user => (
                    <ListGroup.Item
                        key={user.id}
                        action
                        className="d-flex justify-content-between align-items-center"
                        onClick={() => onSelectUser(user)}
                    >
                        <div className="d-flex align-items-center">
                            <div className="me-3">
                                <PersonFill size={24} />
                            </div>
                            <div>
                                <strong>{user.username}</strong>
                                <div className="text-muted small">{user.email}</div>
                            </div>
                        </div>
                        <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleStartChat(user.id);
                            }}
                        >
                            Chat
                        </Button>
                    </ListGroup.Item>
                ))}
                
                {filteredUsers.length === 0 && (
                    <ListGroup.Item className="text-center text-muted">
                        No users found
                    </ListGroup.Item>
                )}
            </ListGroup>
        </div>
    );
};

export default UserList;