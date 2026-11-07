require("dotenv").config()
const app = require('./src/app')
const connectToDb = require('./src/config/db');

(async () => {
    try {
        await connectToDb();
        const port = Number(process.env.PORT) || 5000;
        const host = process.env.HOST || '0.0.0.0';
        const server = app.listen(port, host, () => {
            console.log(`running at ${host}:${port}`);
        });

        const shutdown = (signal) => {
            console.log(`${signal} received, shutting down`);
            server.close(() => process.exit(0));
        };

        process.once('SIGTERM', () => shutdown('SIGTERM'));
        process.once('SIGINT', () => shutdown('SIGINT'));
    } catch (error) {
        console.error('startup failed:', error.message);
        process.exit(1);
    }
})();
