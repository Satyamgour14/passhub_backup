import { Router } from "express";
import { addStaffValidator } from "../validators/addStaffValidator";
import { staffListValidator } from "../validators/staffListValidator";
import { changeStaffRoleValidator } from "../validators/changeStaffRoleValidator";

// create object for staff controller routes
const organizerStaff = new Router(),
    container = require('~/dependency'),
    staffController = container.resolve("staffController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    Authorize = container.resolve("Authorize"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// create route for add staff member
organizerStaff.post("/organizer/staff", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, addStaffValidator, (req, res) => {
    staffController.createStaffMember(req, res);
});

// create route to get staff member list
organizerStaff.get("/organizer/staff", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, staffListValidator, (req, res) => {
    staffController.getStaffList(req, res);
});

// create route to delete staff member
organizerStaff.delete("/organizer/staff/:staff_id", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, (req, res) => {
    staffController.removeStaffMember(req, res);
});

// create route to change staff role
organizerStaff.put("/organizer/staff/:staff_id", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, changeStaffRoleValidator, (req, res) => {
    staffController.updateStaffRole(req, res);
});

export {
    organizerStaff
};