import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button, Form, Container, Card, Alert, Row, Col } from 'react-bootstrap';

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const { login, register } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!isLogin && formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        try {
            if (isLogin) {
                await login(formData.email, formData.password);
            } else {
                if (!formData.username) {
                    setError('Username is required');
                    return;
                }
                await register(formData.username, formData.email, formData.password);
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Authentication failed');
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <Container className="d-flex justify-content-center align-items-center min-vh-100">
            <Row className="w-100">
                <Col md={6} lg={4} className="mx-auto">
                    <Card>
                        <Card.Body>
                            <Card.Title className="text-center mb-4">
                                {isLogin ? 'Login' : 'Register'}
                            </Card.Title>
                            
                            {error && <Alert variant="danger">{error}</Alert>}
                            
                            <Form onSubmit={handleSubmit}>
                                {!isLogin && (
                                    <Form.Group className="mb-3">
                                        <Form.Label>Username</Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleChange}
                                            required
                                            placeholder="Enter username"
                                        />
                                    </Form.Group>
                                )}
                                
                                <Form.Group className="mb-3">
                                    <Form.Label>Email</Form.Label>
                                    <Form.Control
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter email"
                                    />
                                </Form.Group>
                                
                                <Form.Group className="mb-3">
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter password"
                                    />
                                </Form.Group>
                                
                                {!isLogin && (
                                    <Form.Group className="mb-3">
                                        <Form.Label>Confirm Password</Form.Label>
                                        <Form.Control
                                            type="password"
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            required
                                            placeholder="Confirm password"
                                        />
                                    </Form.Group>
                                )}
                                
                                <Button variant="primary" type="submit" className="w-100 mb-3">
                                    {isLogin ? 'Login' : 'Register'}
                                </Button>
                                
                                <div className="text-center">
                                    <Button 
                                        variant="link" 
                                        onClick={() => {
                                            setIsLogin(!isLogin);
                                            setError('');
                                            setFormData({
                                                username: '',
                                                email: '',
                                                password: '',
                                                confirmPassword: ''
                                            });
                                        }}
                                    >
                                        {isLogin ? 'Need an account? Register' : 'Have an account? Login'}
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Auth;