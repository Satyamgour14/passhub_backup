import express from "express";
var http = require('http');
import bodyParser from "body-parser";
import { v1routes } from '!/routes';
import { notFound } from "./middlewares/errorHandler";
import { cronRun } from "./cronRun";
import Path from "path";
import logger from "~/utils/logger";
import swaggerUI from "swagger-ui-express";
import { StatusCodes } from "http-status-codes";
import knexConfig from "~/config/knexfile";
const db = knexConfig;
const fileUpload = require("express-fileupload");
const fs = require('fs');
const cors = require('cors');

var dotenv = require('dotenv').config();
const app = express(),
    APP_PORT = process.env.PORT || process.env.APP_PORT,
    APP_HOST = process.env.APP_HOST;
app.set("port", APP_PORT);
app.set("host", APP_HOST);
// set the view engine to ejs
app.set('view engine', 'ejs');

// for view file
app.set("views", Path.join(__dirname, "modules/v1/admin/views"));

app.use(fileUpload());

let swaggerDefination;
const swaggerFilePath = Path.resolve('src/api-doc/v1/_build/main_doc.json');
if (fs.existsSync(swaggerFilePath)) {
    swaggerDefination = require(swaggerFilePath);
} else {
    swaggerDefination = {};
}

app.use('/api-doc', swaggerUI.serve, swaggerUI.setup(swaggerDefination));

// Serve the coverage report statically
app.use("/coverage-report", express.static(Path.join(__dirname, '__test__/reports/coverage/lcov-report/')));

// parse application/x-www-form-urlencoded
app.use(bodyParser.urlencoded({ extended: false }));
//parse application/json
app.use(bodyParser.json());
app.use('/uploads', express.static('uploads'));
// set path for public folder
app.use(express.static(Path.join(__dirname, 'public')));
app.use(express.static(Path.join(__dirname, '../uploads/admin')));

var allowedDomains = process.env.CORS_ALLOW_DOMAIN;
allowedDomains = allowedDomains.split(',');
app.use(
    cors({
        origin: allowedDomains,
        credentials: true
    })
)

// checking db connection for each request
app.use(async (req, res, next) => {
    try {
        await db.raw('SELECT 1');
        next();
    } catch (error) {
        logger.error("DB connection failed:", error);
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({"code": StatusCodes.INTERNAL_SERVER_ERROR});
    }
});

/**
 * router managment for v1
 */
app.use("/v1", v1routes);
/*set error middleware*/
app.use(notFound); //return default error message not found

cronRun();
global.errorObj = { "status_code": StatusCodes.INTERNAL_SERVER_ERROR, "message": "Internal server error" };

if(process.env.EXECUTE_NOTIFICATION_QUEUE_PROCESSOR === 'true') {
    const container = require('~/dependency'),
    NotificationQueueProcessor = container.resolve("NotificationQueueProcessor");

    NotificationQueueProcessor.start().catch(err => {
        logger.error("Error listening to the queue:", err);
    });
}


// Server starting
if (process.env.NODE_ENV !== 'test') {
    app.listen(app.get("port"), () => {
        console.log(`Server listing at http://${app.get("host")}:${app.get("port")}`)
    })
}


process.on('uncaughtException', ex => {
    console.log("uncaughtException", ex);
    logger.error("uncaughtException: ", ex.message)
    process.exit(1);
})

process.on('unhandledRejection', reason => {
    logger.error("unhandledRejection: " + reason)
    process.exit(1);
})

export default app;