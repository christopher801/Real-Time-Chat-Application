import React from 'react';
import { Card } from 'react-bootstrap';
import { PersonCircle } from 'react-bootstrap-icons';
import { format } from 'date-fns';

const Message = ({ message, isOwnMessage }) => {
    const messageDate = new Date(message.created_at);
    const timeString = format(messageDate, 'HH:mm');
    const dateString = format(messageDate, 'MMM d');

    return (
        <div className={`d-flex mb-3 ${isOwnMessage ? 'justify-content-end' : ''}`}>
            {!isOwnMessage && (
                <div className="me-2">
                    <PersonCircle size={32} />
                </div>
            )}
            
            <Card className={`${isOwnMessage ? 'bg-primary text-white' : 'bg-light'}`}
                  style={{ maxWidth: '70%' }}>
                <Card.Body className="p-2">
                    <div className="d-flex justify-content-between align-items-start">
                        {!isOwnMessage && (
                            <small className="fw-bold">{message.sender_username}</small>
                        )}
                        <div className="d-flex gap-2">
                            <small className="opacity-75">{timeString}</small>
                            <small className="opacity-50">{dateString}</small>
                        </div>
                    </div>
                    <p className="mb-0 mt-1">{message.content}</p>
                </Card.Body>
            </Card>
        </div>
    );
};

export default Message;