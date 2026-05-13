import Path from "path";
import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import notificationConstants from '~/constants/notificationConstants';
import folderConstants from "~/constants/folderConstants";
import segmentConstants from '~/constants/segmentConstants';


class eventService {
    // Constructor function for initializing dependencies
    constructor({ OrganizerEventModel, AzureBlobStorage, commonHelpers, DateTimeUtil, logger, NotificationClient }) {
        this.OrganizerEventModel = OrganizerEventModel;
        this.AzureBlobStorage = AzureBlobStorage;
        this.commonHelpers = commonHelpers;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.NotificationClient = NotificationClient;
    }

    async sendEventCreateNotification(notificationData) {
        const segments = [];
        const favOrgSegment = await this.commonHelpers.prepSegmentTemplate(
            segmentConstants.NOTIFICATION_SEGMENT.FAV_ORG.TEMPLATE,
            {organizerId: notificationData.organizerId}
        )
        segments.push(favOrgSegment);

        this.NotificationClient.sendNotification(
            segments, 
            notificationConstants.NOTIFICATION_TYPES.FAV_ORG_NEW_EVENT, 
            notificationConstants.NOTIFICATION_VERSIONS.VERSION_ONE, 
            { organizerId: notificationData.organizerId, 
                eventName: notificationData.eventName, 
                notificationImageUrl: notificationData.coverImageName, 
                additionalData: { referenceId: notificationData.eventId} 
            }
        );
    }


    /**
     * validate the ticket data
     * @param {*} tickets 
     * @returns 
     */
    async validateTickets(tickets) {
        try {
            // set response for if ticket invalid
            if (tickets.length < 1) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TICKET_KEY');
            }

            for (const ticket of tickets) {

                // checking ticket fields
                if (ticket.ticket_type === undefined || ticket.price === undefined || ticket.ticket_description === undefined || ticket.quantity === undefined || ticket.max_ticket_per_person === undefined) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TICKET_KEY');
                }

                // set response if tickets title length is not between 2 to 30 char.
                if (ticket.ticket_type.length < commonConstants.TICKET.TITLE.MIN_LENGTH || ticket.ticket_type.length > commonConstants.TICKET.TITLE.MAX_LENGTH) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_TITLE_LENGTH_INVALID');
                }

                // set response if ticket description length is not between 2 to 250 char.
                if (ticket.ticket_description.length < commonConstants.TICKET.DESCRIPTION.MIN_LENGTH || ticket.ticket_description.length > commonConstants.TICKET.DESCRIPTION.MAX_LENGTH) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_DESCRIPTION_LENGTH_INVALID');
                }

                // set response if ticket price less then 0 (checking nagative value)                
                if (!ticket.price || Number(ticket.price) < commonConstants.TICKET.MIN_PRICE) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_TICKET_PRICE');
                }

                // set response if ticket quantity less then 0 (checking nagative value)
                if (!ticket.quantity || Number(ticket.quantity) < commonConstants.TICKET.MIN_QUANTITY) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_MIN_TICKET_QUANTITY');
                }

                // set response if per person ticket purchase max quantity is less then 0 (checking nagative value)
                if (!ticket.max_ticket_per_person || Number(ticket.max_ticket_per_person) < commonConstants.TICKET.PER_PERSON) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ENTER_MAX_TICKET_PER_PERSON');
                }

                // set response if per person max ticket purchase quantity is grater then or equel to total ticket quantity
                if (Number(ticket.quantity) <= Number(ticket.max_ticket_per_person)) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_MAX_TICKET_PER_PERSON');
                }

                // convert value string to intiger 
                ticket.price = Number(ticket.price);
                ticket.quantity = Number(ticket.quantity);
                ticket.max_ticket_per_person = Number(ticket.max_ticket_per_person);
            }
            return true;

        } catch (error) {
            this.logger.error('Error in validateTickets:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * validate event dates
     * @param {*} requestData 
     * @returns 
     */
    async validateEventDates(requestData) {
        try {
            //checking event start date is less than current date 
            if (requestData.start_date < this.DateTimeUtil.getCurrentDate()) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_EVENT_START_DATE_LESS_THEN_CURRENT_DATE');
            }


            //checking event end date is less than to start date
            if (requestData.end_date < requestData.start_date) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_EVENT_END_DATE_LESS_THEN_START_DATE');
            }

            //checking event start time and end time if event organize for single day
            if (requestData.start_date === requestData.end_date && requestData.end_at < requestData.start_at) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_EVENT_END_TIME_LESS_THEN_START_TIME');
            }

            return true;

        } catch (error) {
            this.logger.error('Error in validateEventDates:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * create a event
     * @param {*} requestData 
     * @param {*} userData 
     * @param {*} requestFiles 
     * @returns 
     */
    async createEvent(requestData, userData, requestFiles) {

        try {
            // set response if user not select cover image
            if (!requestFiles) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'COVER_IMG_REQUIRE');
            }

            // check valid tickets for event
            let isJson = await this.commonHelpers.isValidJson(requestData.tickets);
            if (!isJson) {
                // set response if tickets not in valid format.
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_NOT_JSON_FORMAT');
            }

            const ticketsArray = JSON.parse(requestData.tickets);

            // validate ticket
            let validateTicketResult = await this.validateTickets(ticketsArray);

            // return response if ticket not valid
            if (validateTicketResult.status_code === StatusCodes.BAD_REQUEST) {
                return validateTicketResult;
            }

            // validate event dates
            let validateDateResult = await this.validateEventDates(requestData);
            // return response if date not valid
            if (validateDateResult.status_code === StatusCodes.BAD_REQUEST) {
                return validateDateResult
            }

            // check presence of the image object
            const isCoverImagePresent = await this.commonHelpers.checkImageObjectPresence(requestFiles);
            if (!isCoverImagePresent) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'COVER_IMG_REQUIRE');
            }

            // calling UploadCoverImage function to upload cover image
            const uploadResult = await this.UploadCoverImage(requestFiles);

            // if image not valid then return response with status code BAD_REQUEST 
            if (!uploadResult.name) {
                return uploadResult;
            }
            const coverImageName = uploadResult.name;

            let insertEvent = await this.commonHelpers.prepareEventDataObject(requestData, userData, coverImageName);

            let event_id = await this.OrganizerEventModel.createEventWithTransaction(insertEvent, ticketsArray);
            if (!event_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_CREATION_FAILED');
            }

            if(requestData.status === commonConstants.EVENT.STATUS.PUBLISHED){
                const notificationData = {
                    organizerId: userData.user_id,
                    eventName: requestData.event_name, 
                    coverImageName: coverImageName, 
                    eventId: event_id
                }
                await this.sendEventCreateNotification(notificationData);
            }
            
            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in createEvent:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * fetch event list (draft, publish, past)
     * @param {*} requestData 
     * @param {*} userData 
     * @returns 
     */
    async organizerEventListService(requestData, userData) {
        try {
            const userId = userData.user_id,
                // if customer try to fetch event list 
                organizationId = !userData.organization_id ? 0 : userData.organization_id;
            let pageNo = requestData.page_no;
            if (pageNo <= 0 || pageNo === undefined) {
                pageNo = 1;
            }

            let fetchEventType = requestData.fetchEventType;

            let limit = 10,
                offset = (pageNo - 1) * limit;

            // Set the searchText variable an empty string if requestData.search is undifined or falsy
            let searchText = !requestData.search ? '' : requestData.search;

            // get event list
            const eventList = await this.OrganizerEventModel.fetchEventList(fetchEventType, searchText, userId, organizationId, offset, limit);

            // encrypt event ids
            this.commonHelpers.encryptObjectKey(eventList, 'event_id');

            // set response
            const response = { eventList }
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response);


        } catch (error) {
            this.logger.error('Error in organizerEventListService:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * edit event details
     * @param {*} requestData 
     * @param {*} requestFiles 
     * @param {*} userData 
     * @param {event_id} params
     */
    async editEventDetails(requestData, requestFiles, userData, params) {
        try {
            const eventId = await this.commonHelpers.decrypt(params.event_id);

            // fetching event details
            const eventIdExist = await this.OrganizerEventModel.fetchEventsSelectedColumn(eventId);

            // if event id not exist then return response
            if (!eventIdExist) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            // If the event does not matched to the logged-in user organization
            if (eventIdExist.organization_id !== userData.organization_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'UNAUTHORIZED_ACCESS');
            }

            // validate event dates
            let validateDateResult = await this.validateEventDates(requestData);
            // return response if date not valid
            if (validateDateResult.status_code === StatusCodes.BAD_REQUEST) {
                return validateDateResult
            }

            // assign old image name in the variable
            let coverImageName = eventIdExist.cover_image;

            // check presence of the image object
            const isCoverImagePresent = await this.commonHelpers.checkImageObjectPresence(requestFiles);
            // update cover image
            if (isCoverImagePresent) {

                // calling UploadCoverImage function to upload cover image
                const uploadResult = await this.UploadCoverImage(requestFiles);

                // if image name not set then return response with status code BAD_REQUEST 
                if (!uploadResult.name) {
                    return uploadResult;
                }

                // delete if not clone image
                await this.deleteCloneImage(coverImageName, eventId);

                coverImageName = uploadResult.name;
            }

            let updateEvent = await this.commonHelpers.prepareEventDataObject(requestData, userData, coverImageName, eventId);

            // update event details
            let result = await this.OrganizerEventModel.updateEventDetails(updateEvent);
            if (!result) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_DETAILS_UPDATE_FAILED');
            }

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in editEventDetails:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * publish drafted event
     * @param {event_id} requestData 
     * @param {*} userData 
     * @returns 
     */
    async promoteEvent(requestData, userData) {
        try {
            const eventId = this.commonHelpers.decrypt(requestData.event_id);
            // fetche event details 
            const eventDetails = await this.OrganizerEventModel.fetchEventsSelectedColumn(eventId);

            // set response if event not found
            if (!eventDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            // set response if event not belong to the users organization
            if (eventDetails.organization_id != userData.organization_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'UNAUTHORIZED_ACCESS');
            }

            // check if event alredy promoted
            if (eventDetails.status === commonConstants.EVENT.STATUS.PUBLISHED) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_ALREADY_PROMOTED');
            }

            //set response if event start date getting less then or equal to current date
            if (eventDetails.start_date <= this.DateTimeUtil.getCurrentDate()) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_START_DATE_HAS_EXPIRED');
            }

            // update event status draft to publish
            let updateData = {
                'eventId': eventId,
                'organizationId': userData.organization_id,
                'status': commonConstants.EVENT.STATUS.PUBLISHED,
            }
            let returnData = await this.OrganizerEventModel.updateEventStatus(updateData)

            if (!returnData) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_PROMOTION_FAILED');
            }

            const notificationData = {
                organizerId: userData.user_id,
                eventName: eventDetails.event_name, 
                coverImageName: eventDetails.cover_image, 
                eventId: eventId
            }
            await this.sendEventCreateNotification(notificationData);

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in promoteEvent:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * delete events
     * @param {event_id} requestData
     * @param {*} userData
     */
    async deleteEvent(requestData, userData) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentDateTime();
            const eventId = this.commonHelpers.decrypt(requestData.event_id);

            let eventDetails = await this.OrganizerEventModel.fetchEventsSelectedColumn(eventId);
            // check event id exist
            if (!eventDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            // checking event not belong to loggedin user's organization
            if (eventDetails.organization_id != userData.organization_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'UNAUTHORIZED_ACCESS');
            }

            // checking event status is not draft
            if (eventDetails.status !== commonConstants.EVENT.STATUS.DRAFT) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ONLY_DRAFT_EVENT_CAN_BE_DELETE');
            }

            // checking event already deleted
            if (eventDetails.is_deleted === commonConstants.STATUS.DELETED) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_ALREADY_DELETED');
            }

            let deleteObj = {
                'deleteStatus': commonConstants.STATUS.DELETED,
                'deletedBy': userData.user_id,
                'deletedAt': currentTime,
                'whereEventId': eventId,
                'whereCreatedBy': userData.user_id
            };

            let returnData = await this.OrganizerEventModel.deleteEvents(deleteObj);

            if (!returnData) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_DELETE_FAILED');
            }

            // set success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error('Error in deleteEvent:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * get event details
     * @param {event_id} requestData 
     * @param {*} userData 
     * @returns 
     */
    async organizerEventDetails(requestData, userData) {
        try {
            const eventId = this.commonHelpers.decrypt(requestData.event_id);

            // fetch event details
            let getEventDetails = await this.OrganizerEventModel.organizerEventDetails(eventId);

            // set response if event not found
            if (!getEventDetails.event_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            // set response user not authorized to view this event details
            if (getEventDetails.organization_id != userData.organization_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'UNAUTHORIZED_ACCESS');
            }

            // remove unnecessary fields
            delete getEventDetails.organization_id;

            // encrypt eventID
            getEventDetails.event_id = this.commonHelpers.encrypt(getEventDetails.event_id);

            // fetch event ticket details
            let tickets = await this.OrganizerEventModel.getEventTickets(eventId);

            for (const ticket of tickets) {
                ticket.id = this.commonHelpers.encrypt(ticket.id)
            }
            getEventDetails.tickets = tickets;

            // set success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', getEventDetails);

        } catch (error) {
            this.logger.error('Error in organizerEventDetails:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * create event clone 
     * @param {event_id} requestData 
     * @param {*} userData 
     * @returns 
     */
    async createDuplicateEvent(requestData, userData) {
        try {
            const eventId = this.commonHelpers.decrypt(requestData.event_id);

            // fetch event details
            let getEventDetails = await this.OrganizerEventModel.fetchEventDetailsForClone(eventId);
            
            // when event id not match
            if (!getEventDetails.event_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            // checking user not authorized to create dupplicate event
            if (getEventDetails.organization_id != userData.organization_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'UNAUTHORIZED_ACCESS');
            }

            // set event status draft
            getEventDetails.status = commonConstants.EVENT.STATUS.DRAFT;

            let duplicateEventObj = await this.commonHelpers.prepareEventDataObject(getEventDetails, userData, getEventDetails.cover_image);
            duplicateEventObj.organizerId = getEventDetails.organizer_id;

            // fetch event ticket details
            let tickets = await this.OrganizerEventModel.getEventTickets(eventId);

            if (tickets.length >= 1) {
                for (const ticket of tickets) {
                    ticket.ticket_description = ticket.description;
                    ticket.max_ticket_per_person = ticket.ticket_per_person_quantity;
                    ticket.price = ticket.ticket_price;
                    // delete unnecessary key
                    delete ticket.id;
                    delete ticket.description;
                }
            }

            // create duplicate event
            let result = await this.OrganizerEventModel.createEventWithTransaction(duplicateEventObj, tickets);
            if (!result) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_CREATION_FAILED');
            }
            const response = {
                "event_id": this.commonHelpers.encrypt(result)
            }
            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response);


        } catch (error) {
            this.logger.error('Error in createDuplicateEvent:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * add/edit ticket details
     * @param {*} requestData 
     * @param {*} userData 
     * @returns 
     */
    async editTicketDetails(requestData, userData, params) {
        try {

            const currentTime = this.DateTimeUtil.getCurrentDateTime(),
                eventId = this.commonHelpers.decrypt(params.event_id);


            // check event id existance
            let isEventIdExist = await this.OrganizerEventModel.organizerEventDetails(eventId);

            // when event id not exist
            if (!isEventIdExist.event_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            let minEditableQuantity = null;
            if (requestData.action_type === commonConstants.ACTION_TYPE.EDIT_TICKET) {

                const ticketId = this.commonHelpers.decrypt(params.ticket_id);

                // Checking a combination of Event ID and Ticket ID exists
                let where = { 'ticketId': ticketId, 'eventId': eventId };
                let isTicketExist = await this.OrganizerEventModel.fetchSingleTicketDetails(where);

                // set response if a combination of Event ID and Ticket ID not exists
                if (!isTicketExist) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_NOT_MATCH_TO_EVENT');
                }

                // set minimum editable total quantity
                minEditableQuantity = isTicketExist.booked_quantity + isTicketExist.hold_quantity;
            }

            // prepare ticket array to validate
            const tickets = [];
            const ticektData = {
                'ticket_type': requestData.ticket_type,
                'ticket_description': requestData.description,
                'price': requestData.price,
                'quantity': requestData.quantity,
                'max_ticket_per_person': requestData.max_ticket_per_person,
            };
            // push object into the tickets array
            tickets.push(ticektData);

            // validate ticket data 
            const validateTicketResult = await this.validateTickets(tickets);

            // return response if ticket not valid
            if (validateTicketResult.status_code === StatusCodes.BAD_REQUEST) {
                return validateTicketResult;
            }

            // prepare ticket object with common keys for add-edit ticket
            const ticketObj = {
                "ticketType": requestData.ticket_type,
                "quantity": requestData.quantity,
                "maxTicketPerPerson": requestData.max_ticket_per_person,
                "price": requestData.price,
                "description": requestData.description,
            }

            if (requestData.action_type === commonConstants.ACTION_TYPE.EDIT_TICKET) {

                // return response if requested quantity less then minimum editable quantity
                if (requestData.quantity < minEditableQuantity) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_QUANTITY_LESS_THAN_ALLOW_TICKET_QUANTITY');
                }

                const ticketId = this.commonHelpers.decrypt(params.ticket_id);

                // additional keys in ticketObj
                ticketObj.updatedAt = currentTime,
                    ticketObj.updatedBy = userData.user_id,
                    ticketObj.whereTicketId = ticketId

                let returnData = await this.OrganizerEventModel.updateTicketDetails(ticketObj);
                if (!returnData) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_UPDATE_FAILED');
                }
            } else { // add new ticket

                // additional keys in ticketObj
                ticketObj.eventId = eventId;
                ticketObj.createdOn = currentTime;
                let returnData = await this.OrganizerEventModel.addTicket(ticketObj);
                if (!returnData) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_CREATION_FAILED');
                }
            }
            // set success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');


        } catch (error) {
            this.logger.error('Error in editTicketDetails:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');

        }
    }


    /**
     * set ticket status active/inactive
     * @param {*} requestData 
     * @param {*} requestParams 
     * @returns 
     */
    async changeTicketStatus(requestData, requestParams) {
        try {
            const eventId = this.commonHelpers.decrypt(requestParams.event_id),
                ticketId = this.commonHelpers.decrypt(requestParams.ticket_id);

            // Checking a combination of Event ID and Ticket ID exists
            let where = { 'ticketId': ticketId, 'eventId': eventId };
            let getData = await this.OrganizerEventModel.fetchSingleTicketDetails(where);

            if (!getData) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_NOT_MATCH_TO_EVENT');
            }

            // if ticket parchesed or hold by customer so restricted organizer to change ticket status inactive
            if (!requestData.status && (getData.booked_quantity || getData.hold_quantity)) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_PURCHASED_SO_YOU_CANT_CHANGE_STATUS');
            }

            let updateObj = {
                'setStatus': requestData.status,
                'whereTicketId': ticketId
            }
            // updating event status
            let result = await this.OrganizerEventModel.updateTicketStatus(updateObj);
            if (!result) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_STATUS_UPDATE_FAILED');
            }

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');


        } catch (error) {
            this.logger.error('Error in changeTicketStatus:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * upload cover image
     * @param {*} requestFiles 
     * @returns 
     */
    async UploadCoverImage(requestFiles) {
        try {
            const coverImage = requestFiles.cover_image;
            const coverImageUploadingPath = folderConstants.ORGANIZER.EVENT_COVER_UPLOAD;

            // Checking single image
            if (Array.isArray(coverImage) || coverImage.length > commonConstants.EVENT.MIN_COVER_IMAGES_UPLOAD) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ONLY_SINGLE_IMG_UPLOAD');
            }

            // Checking image size
            if (Math.round(coverImage.size) >= commonConstants.IMAGE.MAX_SIZE) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PICTURE_SIZE_LIMIT');
            }

            //Checking extention of cover image
            const extensionName = Path.extname(coverImage.name).toLowerCase(),
                allowedExtention = commonConstants.IMAGE.EXTENSIONS;
            if (!allowedExtention.includes(extensionName)) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EXTENTION_FILE');
            }

            // set azer config
            await this.commonHelpers.setAzureBlobStorageConfig(this.AzureBlobStorage);

            // upload new cover image
            let coverImgUploaded = await this.AzureBlobStorage.uploadFile(coverImage, coverImageUploadingPath);
            return coverImgUploaded;


        } catch (error) {
            this.logger.error('Error in UploadCoverImage:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * delete cover image
     * @param {*} previousCoverImg 
     * @param {*} eventId 
     * @returns 
     */
    async deleteCloneImage(previousCoverImg, eventId) {
        try {
            const coverImageUploadingPath = folderConstants.ORGANIZER.EVENT_COVER_UPLOAD;
            // set azer config
            await this.commonHelpers.setAzureBlobStorageConfig(this.AzureBlobStorage);

            // checking the existance of clone event's cover img
            const isCloneImg = await this.OrganizerEventModel.isCloneEventCoverImage(previousCoverImg, eventId);

            // remove old cover image if this is not exist in clone event
            if (previousCoverImg && !isCloneImg) {
                await this.AzureBlobStorage.deleteFile(previousCoverImg, coverImageUploadingPath);
            }

        } catch (error) {
            this.logger.error('Error in UploadCoverImage:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }


    /**
     * delete tickets
     * @param {*} requestParams 
     * @returns 
     */
    async deleteTicket(requestParams, userData) {
        try {
            const eventId = this.commonHelpers.decrypt(requestParams.event_id),
                ticketId = this.commonHelpers.decrypt(requestParams.ticket_id);
            const getEventTicketCount = await this.OrganizerEventModel.getEventTicketCount(eventId);

            if (getEventTicketCount.totalCount === commonConstants.EVENT.MIN_TICKETS) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CANT_DELETE_TICKETS_MINIMUM_TICKIT_ONE');
            }

            // Checking a combination of Event ID and Ticket ID exists
            let where = { 'ticketId': ticketId, 'eventId': eventId };
            let getData = await this.OrganizerEventModel.fetchSingleTicketDetails(where);

            if (!getData) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_NOT_MATCH_TO_EVENT');
            }

            // if ticket parchesed by customer so restricted organizer to delete ticket
            if (getData.booked_quantity || getData.hold_quantity) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_PURCHASED_SO_YOU_CANT_DELETE_TICKET');
            }

            // delete ticket
            const dltResult = await this.OrganizerEventModel.deleteTickets(where);
            if (!dltResult) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TICKET_DELETE_FAILED');
            }

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');


        } catch (error) {
            this.logger.error('Error in deleteTicket:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    /**
     * Craete get event dashboard details service.
     * @param {*} reqParams 
     * @param {*} reqUser 
     * @returns 
     */
    async getEventDashboardDetails(reqParams, reqUser) {
        try {
            // Decrypt eventId.
            const eventId = await this.commonHelpers.decrypt(reqParams.event_id);

            // Get event dashboard data.
            const getEventDashboardDetails = await this.OrganizerEventModel.getEventDashboardDetails(eventId, reqUser.organization_id);

            if (getEventDashboardDetails.length === 0) {
                // Return event not found response. 
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            var totalBookingCount = 0,
                totalQuantityCount = 0,
                tickets = [];
            getEventDashboardDetails.forEach(element => {

                totalBookingCount += element.total_booking
                totalQuantityCount += element.total_quantity
                tickets.push({
                    "ticket_type": element.ticket_type,
                    "booked_count": element.booked_count
                })
            });

            const data = {
                "event_id": reqParams.event_id,
                "total_booking": totalBookingCount,
                "total_quantity": totalQuantityCount,
                "total_view": getEventDashboardDetails[0].view_count,
                "ticket_buyers": getEventDashboardDetails[0].ticket_buyers,
                "tickets": tickets
            }

            // Return success response.
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', data);

        } catch (error) {
            this.logger.error(error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }



    /**
     * Fetch ticket list for scanner
     * @param {*} reqParams 
     */
    async fetchEventsTicketList(reqParams) {
        try {
            // Decoded event_id
            const eventId = await this.commonHelpers.decrypt(reqParams.event_id);

            // fetch event details
            let getEventDetails = await this.OrganizerEventModel.fetchEventsSelectedColumn(eventId);

            // set response if event not found
            if (!getEventDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EVENT_NOT_FOUND');
            }

            // Fetch event booking tickets.
            const fetchEventBookingTickets = await this.OrganizerEventModel.fetchEventsTicketList(eventId);

            // Encrypted events id.
            await this.commonHelpers.encryptObjectKey(fetchEventBookingTickets, 'ticket_id');

            const data = {
                "currency_id": getEventDetails.currency_id,
                "event_type": getEventDetails.event_type,
                "event_tickets": fetchEventBookingTickets
            }

            // Return booking tickets response.
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', data);

        } catch (error) {
            this.logger.error(error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }
}

module.exports = eventService;