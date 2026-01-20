# Real-Time Chat Application

A full-featured real-time chat application with JWT authentication, one-to-one messaging, and persistent storage.

## Features
- User registration and login with JWT authentication
- One-to-one real-time chat using Socket.io
- Persistent message storage in MariaDB
- Clean, responsive UI with Bootstrap
- Production-ready code structure

## Tech Stack
**Frontend:**
- React with Vite
- Bootstrap 5
- Socket.io-client
- Axios

**Backend:**
- Node.js with Express
- Socket.io
- MariaDB/MySQL
- JWT authentication
- bcrypt password hashing

## Prerequisites
- Node.js (v16+)
- MariaDB or MySQL
- npm or yarn

## Installation

### 1. Database Setup
```bash
# Create database and user
mysql -u root -p
CREATE DATABASE chatapp;
USE chatapp;

# Run the schema
source database/schema.sql