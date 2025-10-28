const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/authRoutes');

// Load environment variables
dotenv.config();

// Connect to MongoDB
const mongoURI = process.env.MONGO_URI;
mongoose.connect(mongoURI)
    .then(() => console.log('MongoDB connected'))
    .catch((err) => {
        console.error('MongoDB connection error:', err);
        process.exit(1);
    });

// Create Express app
const app = express();

// Middleware
app.use(cors(
    {origin: process.env.CORS_ORIGIN || '*'}
));
app.use(express.json());

// Basic route
app.get('/', (req, res) => {
    res.json({ message: "Welcome to Todo App API" });
});

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api', taskRoutes);

// Set port and start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
