const mongoose = require('mongoose');

const connectToDb = async () => {
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is required');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('connected to db');
};

module.exports = connectToDb;
