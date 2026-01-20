const pool = require('../config/db');

class Message {
    static async create(conversationId, senderId, content) {
        const [result] = await pool.execute(
            'INSERT INTO messages (conversation_id, sender_id, content) VALUES (?, ?, ?)',
            [conversationId, senderId, content]
        );
        
        // Update conversation updated_at timestamp
        await pool.execute(
            'UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [conversationId]
        );

        return this.findById(result.insertId);
    }

    static async findById(id) {
        const [rows] = await pool.execute(
            'SELECT * FROM messages WHERE id = ?',
            [id]
        );
        return rows[0];
    }

    static async getConversationMessages(conversationId, limit = 50, offset = 0) {
        const [rows] = await pool.execute(`
            SELECT m.*, u.username as sender_username 
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.conversation_id = ?
            ORDER BY m.created_at DESC
            LIMIT ? OFFSET ?
        `, [conversationId, limit, offset]);
        return rows.reverse();
    }

    static async markAsRead(messageId) {
        await pool.execute(
            'UPDATE messages SET read_at = CURRENT_TIMESTAMP WHERE id = ?',
            [messageId]
        );
    }
}

module.exports = Message;