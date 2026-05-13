/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS fetch_organizer_event_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE fetch_organizer_event_details(
                IN eventID INT,
                IN selectForApi VARCHAR(30)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN
            DECLARE sql_query TEXT;
    
            IF selectForApi = 'editEventDetails' THEN
                SET @sql_query = 'SELECT organization_id, cover_image ';

            ELSEIF selectForApi = 'promoteEvent' THEN
                SET @sql_query = 'SELECT organization_id, status, DATE_FORMAT(start_date, "%Y-%m-%d") AS start_date ';
            
            ELSEIF selectForApi = 'deleteEvent' THEN
                SET @sql_query = 'SELECT organization_id, status, is_deleted ';
            
            ELSEIF selectForApi = 'eventDetails' THEN
                SET @sql_query = ' SELECT events.cover_image,
                events.organization_id,
                events.id AS event_id,
                events.event_name,
                events.description,
                events.status,
                events.is_deleted,
                events.address,
                events.latitude,
                events.longitude,
                events.start_at,
                events.end_at,
                events.time_zone,
                events.event_type,
                events.fund_released,
          
                DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date,
                DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
                DATE_FORMAT(events.ticket_purchase_end_date, "%Y-%m-%d %H:%i:%s") AS ticket_purchase_end_date,
                events.currency_id,
                MIN(events_tickets.price) AS min_price,
                MAX(events_tickets.price) AS max_price,
                CONCAT(users.first_name, " ", users.last_name) AS created_by_name,
                SUM(events_tickets.quantity) - COALESCE(SUM(events_tickets.booked_quantity), 0) AS remaining_quantity,
                SUM(events_tickets.price * events_tickets.booked_quantity) AS total_amount,
                CASE
                    WHEN events.status = 0 THEN 0
                    WHEN events.status = 1 AND start_date > CURDATE() THEN 1
                    WHEN events.status = 1 AND start_date <= CURDATE() THEN 2
                END AS event_status';
    
    
            ELSEIF selectForApi = 'duplicateEvent' THEN
                SET @sql_query = ' SELECT events.cover_image,
                events.organization_id,
                events.id AS event_id,
                events.organizer_id,
                events.created_by,
                events.event_name,
                events.description,
                events.status,
                events.event_type,
                events.address,
                events.latitude,
                events.longitude,
                events.start_at,
                events.end_at,
                events.time_zone,
                DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date,
                DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
                DATE_FORMAT(events.ticket_purchase_end_date, "%Y-%m-%d %H:%i:%s") AS ticket_purchase_end_date,
                events.currency_id,
                MIN(events_tickets.price) AS min_price,
                MAX(events_tickets.price) AS max_price,
                CONCAT(users.first_name, " ", users.last_name) AS created_by_name,
                SUM(events_tickets.quantity) - COALESCE(SUM(events_tickets.booked_quantity), 0) AS remaining_quantity,
                SUM(events_tickets.price * events_tickets.booked_quantity) AS total_amount,
               
                CASE
                    WHEN events.status = 0 THEN 0
                    WHEN events.status = 1 AND start_date > CURDATE() THEN 1
                    WHEN events.status = 1 AND start_date <= CURDATE() THEN 2
                END AS event_status';
            ELSE
                    SET @sql_query = 'SELECT * ';
                END IF;
    
            
            SET @sql_query = CONCAT(@sql_query, ' FROM events');
    
            IF selectForApi IN ('eventDetails', 'duplicateEvent') THEN
                SET @sql_query = CONCAT(@sql_query, '
                    LEFT JOIN events_tickets ON events_tickets.event_id = events.id
                    LEFT JOIN users ON users.id = events.created_by');
            END IF;
    
            SET @sql_query = CONCAT(@sql_query, ' WHERE events.id = ? LIMIT 1');
		
            PREPARE final_query FROM @sql_query;
            SET @eventID = eventID;
            
            EXECUTE final_query USING @eventID;
            DEALLOCATE PREPARE final_query;

    END`);
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE fetch_organizer_event_details`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE fetch_organizer_event_details(
            IN eventID INT,
            IN selectForApi VARCHAR(30)
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        DECLARE sql_query TEXT;

        IF selectForApi = 'editEventDetails' THEN
            SET @sql_query = 'SELECT organization_id, cover_image ';

        ELSEIF selectForApi = 'promoteEvent' THEN
            SET @sql_query = 'SELECT organization_id, status, DATE_FORMAT(start_date, "%Y-%m-%d") AS start_date ';
        
        ELSEIF selectForApi = 'deleteEvent' THEN
            SET @sql_query = 'SELECT organization_id, status, is_deleted ';
        
        ELSEIF selectForApi = 'eventDetails' THEN
            SET @sql_query = ' SELECT events.cover_image,
            events.organization_id,
            events.id AS event_id,
            events.event_name,
            events.description,
            events.status,
            events.is_deleted,
            events.address,
            events.latitude,
            events.longitude,
            events.start_at,
            events.end_at,
            events.time_zone,
            events.event_type,
            events.fund_released,
      
            DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date,
            DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
            DATE_FORMAT(events.ticket_purchase_end_date, "%Y-%m-%d") AS ticket_purchase_end_date,
            events.currency_id,
            MIN(events_tickets.price) AS min_price,
            MAX(events_tickets.price) AS max_price,
            CONCAT(users.first_name, " ", users.last_name) AS created_by_name,
            SUM(events_tickets.quantity) - COALESCE(SUM(events_tickets.booked_quantity), 0) AS remaining_quantity,
            SUM(events_tickets.price * events_tickets.booked_quantity) AS total_amount,
            CASE
                WHEN events.status = 0 THEN 0
                WHEN events.status = 1 AND start_date > CURDATE() THEN 1
                WHEN events.status = 1 AND start_date <= CURDATE() THEN 2
            END AS event_status';


        ELSEIF selectForApi = 'duplicateEvent' THEN
            SET @sql_query = ' SELECT events.cover_image,
            events.organization_id,
            events.id AS event_id,
            events.organizer_id,
            events.created_by,
            events.event_name,
            events.description,
            events.status,
            events.event_type,
            events.address,
            events.latitude,
            events.longitude,
            events.start_at,
            events.end_at,
            events.time_zone,
            events.ticket_purchase_end_date,
            DATE_FORMAT(events.start_date, "%Y-%m-%d") AS start_date,
            DATE_FORMAT(events.end_date, "%Y-%m-%d") AS end_date,
            DATE_FORMAT(events.ticket_purchase_end_date, "%Y-%m-%d") AS ticket_purchase_end_date,
            events.currency_id,
            MIN(events_tickets.price) AS min_price,
            MAX(events_tickets.price) AS max_price,
            CONCAT(users.first_name, " ", users.last_name) AS created_by_name,
            SUM(events_tickets.quantity) - COALESCE(SUM(events_tickets.booked_quantity), 0) AS remaining_quantity,
            SUM(events_tickets.price * events_tickets.booked_quantity) AS total_amount,
           
            CASE
                WHEN events.status = 0 THEN 0
                WHEN events.status = 1 AND start_date > CURDATE() THEN 1
                WHEN events.status = 1 AND start_date <= CURDATE() THEN 2
            END AS event_status';
        ELSE
                SET @sql_query = 'SELECT * ';
            END IF;

        
        SET @sql_query = CONCAT(@sql_query, ' FROM events');

        IF selectForApi IN ('eventDetails', 'duplicateEvent') THEN
            SET @sql_query = CONCAT(@sql_query, '
                LEFT JOIN events_tickets ON events_tickets.event_id = events.id
                LEFT JOIN users ON users.id = events.created_by');
        END IF;

        SET @sql_query = CONCAT(@sql_query, ' WHERE events.id = ? LIMIT 1');
    
        PREPARE final_query FROM @sql_query;
        SET @eventID = eventID;
        
        EXECUTE final_query USING @eventID;
        DEALLOCATE PREPARE final_query;

END`);
    });
};