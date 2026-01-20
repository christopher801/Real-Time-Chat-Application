const http = require('http');
const app = require('./src/app');
const configureSocket = require('./src/config/socket');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Configure Socket.IO
const io = configureSocket(server);

// Store io instance for use in routes if needed
app.set('io', io);

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});