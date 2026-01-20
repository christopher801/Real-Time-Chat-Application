const pool = require('../config/db');

class Conversation {
    static async findOrCreate(user1Id, user2Id) {
        // Ensure consistent ordering to prevent duplicate conversations
        const [participant1, participant2] = user1Id < user2Id ? [user1Id, user2Id] : [user2Id, user1Id];

        let [rows] = await pool.execute(
            'SELECT * FROM conversations WHERE participant1_id = ? AND participant2_id = ?',
            [participant1, participant2]
        );

        if (rows.length > 0) {
            return rows[0];
        }

        const [result] = await pool.execute(
            'INSERT INTO conversations (participant1_id, participant2_id) VALUES (?, ?)',
            [participant1, participant2]
        );

        return { id: result.insertId, participant1_id: participant1, participant2_id: participant2 };
    }

    static async getUserConversations(userId) {
        const [rows] = await pool.execute(`
            SELECT c.*, 
                   u1.username as user1_username,
                   u2.username as user2_username,
                   (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
                   (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message_time
            FROM conversations c
            JOIN users u1 ON c.participant1_id = u1.id
            JOIN users u2 ON c.participant2_id = u2.id
            WHERE c.participant1_id = ? OR c.participant2_id = ?
            ORDER BY c.updated_at DESC
        `, [userId, userId]);

        return rows.map(conv => {
            const otherUser = conv.participant1_id === userId ? {
                id: conv.participant2_id,
                username: conv.user2_username
            } : {
                id: conv.participant1_id,
                username: conv.user1_username
            };

            return {
                id: conv.id,
                otherUser,
                lastMessage: conv.last_message,
                lastMessageTime: conv.last_message_time,
                updatedAt: conv.updated_at
            };
        });
    }

    static async getConversationBetween(user1Id, user2Id) {
        const [participant1, participant2] = user1Id < user2Id ? [user1Id, user2Id] : [user2Id, user1Id];
        
        const [rows] = await pool.execute(
            'SELECT * FROM conversations WHERE participant1_id = ? AND participant2_id = ?',
            [participant1, participant2]
        );
        return rows[0];
    }
}

module.exports = Conversation;