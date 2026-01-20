const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');

// Get all users except current user
router.get('/users', auth, async (req, res) => {
    try {
        const users = await User.getAllUsersExcept(req.user.id);
        res.json(users);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get user conversations
router.get('/conversations', auth, async (req, res) => {
    try {
        const conversations = await Conversation.getUserConversations(req.user.id);
        res.json(conversations);
    } catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get messages for a conversation
router.get('/conversations/:conversationId/messages', auth, async (req, res) => {
    try {
        const { conversationId } = req.params;
        const { limit = 50, offset = 0 } = req.query;

        const messages = await Message.getConversationMessages(conversationId, parseInt(limit), parseInt(offset));
        res.json(messages);
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Start a conversation with a user
router.post('/conversations', auth, async (req, res) => {
    try {
        const { userId } = req.body;
        
        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        if (userId === req.user.id) {
            return res.status(400).json({ error: 'Cannot start conversation with yourself' });
        }

        const conversation = await Conversation.findOrCreate(req.user.id, userId);
        
        // Get other user details
        const otherUser = await User.findById(userId);
        
        res.json({
            id: conversation.id,
            otherUser: {
                id: otherUser.id,
                username: otherUser.username
            }
        });
    } catch (error) {
        console.error('Create conversation error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;