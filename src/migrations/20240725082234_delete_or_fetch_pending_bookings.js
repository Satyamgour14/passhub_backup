/**
 * marge the two procedure fetch_pending_ticket_list & delete_pending_ticket_booking
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_or_fetch_pending_ticket_bookings`)
    .then(() => { return knex.raw(`DROP PROCEDURE IF EXISTS fetch_pending_ticket_list`)})
    .then(() => { return knex.raw(`DROP PROCEDURE IF EXISTS delete_pending_ticket_booking`)})
    .then(() => {
        return knex.raw(`CREATE PROCEDURE delete_or_fetch_pending_ticket_bookings(
            IN bookingId BIGINT, 
            IN isDeletePendingTickets INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
            DECLARE done INT DEFAULT 0;
            DECLARE eventId BIGINT;
            DECLARE eventTicketTypeId BIGINT;
            DECLARE totalQuantity INT;
    
            -- Fetch pending ticket list in pendingTickets
            DECLARE pendingTickets CURSOR FOR 
                SELECT event_id, event_ticket_type_id, total_quantity
                FROM users_bookings
                LEFT JOIN bookings ON bookings.booking_id = users_bookings.booking_id 
                WHERE users_bookings.booking_id = bookingId AND booking_status = 0;

            DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;
            DECLARE EXIT HANDLER FOR SQLEXCEPTION
            BEGIN
                ROLLBACK;
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error occurred during deletation opration of pending tickets. Transaction rolled back.';
            END;
    
            -- Fetch pending ticket list
            IF isDeletePendingTickets = 0 THEN
                SELECT event_id, event_ticket_type_id, total_quantity
                FROM users_bookings
                LEFT JOIN bookings ON bookings.booking_id = users_bookings.booking_id 
                WHERE users_bookings.booking_id = bookingId AND booking_status = 0;
        
            ELSEIF isDeletePendingTickets = 1 THEN
                -- Start transaction
                START TRANSACTION;

                -- Open cursor
                OPEN pendingTickets;

                read_loop: LOOP
                    FETCH pendingTickets INTO eventId, eventTicketTypeId, totalQuantity;
                    IF done THEN
                        LEAVE read_loop;
                    END IF;

                    -- Lock rows for update
                    SELECT id AS ticket_id FROM events_tickets
                    WHERE events_tickets.id = eventTicketTypeId
                    AND events_tickets.event_id = eventId
                    FOR UPDATE;

                    -- Update hold quantity
                    UPDATE events_tickets
                    SET hold_quantity = hold_quantity - totalQuantity
                    WHERE id = eventTicketTypeId AND event_id = eventId;
                END LOOP;

                -- Close cursor
                CLOSE pendingTickets;

                -- Delete pending bookings
                DELETE FROM users_bookings 
                WHERE booking_id = bookingId AND booking_status = 0;

                -- Commit transaction
                COMMIT;

            END IF;
    
        END`)}
    );
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE delete_or_fetch_pending_ticket_bookings`);
};
