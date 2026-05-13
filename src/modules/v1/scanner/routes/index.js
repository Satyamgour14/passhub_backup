import { Router } from "express";
import { scanQrCodeValidator } from "../validators/scanQrCodeValidator";

// create object for scanner controller routes.
const scanner = new Router();

// Import the container
const container = require('~/dependency'),
    scannerController = container.resolve("scannerController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    Authorize = container.resolve("Authorize"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create route for scan QR code in scannerController.
scanner.put('/scanner/checkIn', checkApiHeaders, jwtVerifyToken,  Authorize.authorizeScanner, scanQrCodeValidator, (req, res) => { 
    scannerController.scanQRCode(req, res); 
});

export {
    scanner
};