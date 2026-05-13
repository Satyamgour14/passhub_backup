import { Router } from "express";
import { createEventValidator } from "../validators/createEventValidator";
import { eventListValidation } from "../validators/eventListValidation";
import { editEventValidator } from "../validators/editEventValidator";
import { editTicketValidator } from "../validators/editTicketValidator";
import { editTicketStatusValidator } from "../validators/editTicketStatusValidator";
import commonConstants from '~/constants/commonConstants';

// create object for events controller routes
const organizerEvent = new Router(),
    container = require('~/dependency'),
    organizerEventController = container.resolve('organizerEventController'),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    Authorize = container.resolve("Authorize"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");


//this route use for create event
organizerEvent.post("/organizer/events", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, createEventValidator, (req, res) => { 
    organizerEventController.createEvent(req, res); 
});

// this route use to get all organizer's event list (draft, upcoming, past)
organizerEvent.get("/organizer/events", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, eventListValidation, (req, res) => { 
    organizerEventController.organizerEventList(req, res) 
});

// this route use to get event details with ticket details
organizerEvent.get("/organizer/events/:event_id", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, (req, res) => { 
    organizerEventController.organizerEventDetails(req, res) 
})

// this route use for edit the event details
organizerEvent.put("/organizer/events/:event_id", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, editEventValidator, (req, res) => { 
    organizerEventController.editEventDetails(req, res) 
});

// this route use for promote the events
organizerEvent.put("/organizer/events/:event_id/promote", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, (req, res) => { 
    organizerEventController.promoteEvent(req, res) 
})

// this route use for delete the event
organizerEvent.delete("/organizer/events/:event_id", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, (req, res) => { 
    organizerEventController.deleteEvent(req, res) 
})

// this route use for copy the event
organizerEvent.post("/organizer/events/:event_id/clone", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, (req, res) => { 
    organizerEventController.createDuplicateEvent(req, res) 
})

// this route use for edit ticket details
organizerEvent.put("/organizer/events/:event_id/ticket/:ticket_id", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, editTicketValidator, (req, res,next) => {
    req.body.action_type = commonConstants.ACTION_TYPE.EDIT_TICKET;
    next();
}, (req, res) => { organizerEventController.editTicketDetails(req, res) })

// this route use for change ticket status available/unavailable
organizerEvent.put("/organizer/events/:event_id/ticket/:ticket_id/ticketStatus", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, editTicketStatusValidator, (req, res) => { 
    organizerEventController.changeTicketStatus(req, res) 
})

// this route use for delete the event
organizerEvent.delete("/organizer/events/:event_id/ticket/:ticket_id", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, (req, res) => { 
    organizerEventController.deleteTicket(req, res) 
})

// Create route for get event dashboard details API in organizerEventController.
organizerEvent.get("/organizer/events/:event_id/dashboard", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, (req, res) => { 
    organizerEventController.getEventDashboardDetails(req, res) 
});

// this route use for add new tikets
organizerEvent.post("/organizer/events/:event_id/ticket", checkApiHeaders, jwtVerifyToken, Authorize.authorizeOrganizer, editTicketValidator, (req, res,next) => {
    req.body.action_type = commonConstants.ACTION_TYPE.ADD_TICKET;
    next();
}, (req, res) => {organizerEventController.editTicketDetails(req, res)});


// this route use for get tikets list for scanner
organizerEvent.get('/organizer/events/:event_id/tickets', checkApiHeaders, jwtVerifyToken, Authorize.authorizeScanner, (req, res) => { 
    organizerEventController.fetchEventsTicketList(req, res); 
});

organizerEvent.get("/scanner/events", checkApiHeaders, jwtVerifyToken,  Authorize.authorizeScanner, eventListValidation, (req, res) => { 
    organizerEventController.organizerEventList(req, res) 
});


export {
    organizerEvent
};