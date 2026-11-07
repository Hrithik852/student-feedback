const mongoose = require('mongoose');

const connectToDb = () => {
    mongoose.connect(process.env.MONGODB_URI).then(() => {
        console.log('connected to db');
    }).catch(err => {
        console.error('db connection error:', err);
    });
};

module.exports = connectToDb;
