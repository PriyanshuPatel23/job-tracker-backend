const express = require("express");
const { PORT } = require("./config/envConfig");
const apiRoutes = require('./routes/index');
const { ConnectDB } = require("./config/dbConfig");
const morgan = require("morgan");
const cors = require('cors');
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors())

app.use(express.json())

app.use(express.urlencoded({extended: true}));

app.use(morgan('dev'))

app.use('/api', apiRoutes);

app.use(errorHandler);

app.listen(PORT, async () =>{
    console.log(`Server is listening on Port : ${PORT}`);
    await ConnectDB();
})

