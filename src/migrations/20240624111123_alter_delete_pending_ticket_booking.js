/**
 * UPDATE the row with locking row
 * DELETE row using booking id intead of user id
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_pending_ticket_booking`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_pending_ticket_booking(
            IN bookingId BIGINT, 
            IN pendingTickets JSON
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        
        
        BEGIN
            DECLARE i INT DEFAULT 0;
            DECLARE pendingTicketCount INT DEFAULT JSON_LENGTH(pendingTickets);
            
            DECLARE EXIT HANDLER FOR SQLEXCEPTION
            BEGIN
                ROLLBACK;
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error occurred during insertion. Transaction rolled back.';
            END;

            START TRANSACTION;
            
            WHILE i < pendingTicketCount DO
         
                SET @eventId = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', i, '].event_id')));
                SET @eventTicketTypeId = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', i, '].event_ticket_type_id')));
                SET @totalQuantity = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', i, '].total_quantity')));
                

                -- Lock rows for update
                SELECT id FROM events_tickets
                WHERE events_tickets.id = @eventTicketTypeId
                AND events_tickets.event_id = @eventId
                FOR UPDATE;


                -- update hold quantity
                UPDATE events_tickets
                SET events_tickets.hold_quantity = events_tickets.hold_quantity - @totalQuantity
                WHERE events_tickets.id = @eventTicketTypeId
                AND events_tickets.event_id = @eventId;


                SET i = i + 1;
            END WHILE;
        
            -- delete pending the bookings
            DELETE FROM users_bookings WHERE booking_id = bookingId;
        
            COMMIT;

        END`)
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE delete_pending_ticket_booking`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_pending_ticket_booking(
            IN userId BIGINT, 
            IN pendingTickets JSON
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        
        
        BEGIN
            DECLARE i INT DEFAULT 0;
            DECLARE pendingTicketCount INT DEFAULT JSON_LENGTH(pendingTickets);
            
            DECLARE EXIT HANDLER FOR SQLEXCEPTION
            BEGIN
                ROLLBACK;
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error occurred during insertion. Transaction rolled back.';
            END;

            START TRANSACTION;
            
            WHILE i < pendingTicketCount DO
         
                SET @eventId = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', i, '].event_id')));
                SET @eventTicketTypeId = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', i, '].event_ticket_type_id')));
                SET @totalQuantity = JSON_UNQUOTE(JSON_EXTRACT(pendingTickets, CONCAT('$[', i, '].total_quantity')));
                
                -- update hold quantity
                UPDATE events_tickets
                SET events_tickets.hold_quantity = events_tickets.hold_quantity - @totalQuantity
                WHERE events_tickets.id = @eventTicketTypeId
                AND events_tickets.event_id = @eventId;
                
                SET i = i + 1;
            END WHILE;
        
            -- delete pending the bookings
            DELETE FROM users_bookings WHERE booking_status = 0  AND user_id = userId;
        
            COMMIT;

        END`)
    });
};
