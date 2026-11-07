require("dotenv").config()
const app = require('./src/app')
const connectToDb = require('./src/config/db');
(async () => {
    await connectToDb()
    const port = process.env.PORT || 5000;
    app.listen(port, () => {
        console.log(`running at ${port}`)
    })
})();
