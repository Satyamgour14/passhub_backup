/**
 * use transaction in the procedure
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS delete_all_pending_bookings`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE delete_all_pending_bookings(
	IN allowedBookingHoldTime INT,
	IN currentDateTime DATETIME
) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

BEGIN
    DECLARE done INT DEFAULT 0; 
    DECLARE bookingId BIGINT; 
    DECLARE eventId BIGINT; 
    DECLARE eventTicketTypeId BIGINT; 
    DECLARE totalQuantity INT;


    -- Fetch all pending tickets whose hold time exceeds the allowed hold time 
    DECLARE allPendingTickets CURSOR FOR
    SELECT
        ub.booking_id,
        b.event_id,
        b.event_ticket_type_id,
        b.total_quantity
    FROM users_bookings ub
    INNER JOIN bookings b ON ub.booking_id = b.booking_id
    WHERE
        TIMESTAMPDIFF(
            SECOND,
            tickets_hold_from,
            timestamp(currentDateTime)) > allowedBookingHoldTime 
            AND ub.booking_status = 0
            FOR UPDATE; -- This will lock the selected rows 

	DECLARE CONTINUE HANDLER FOR NOT FOUND
    SET done = 1;
    
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        -- Rollback the transaction if an error occurs
        ROLLBACK;
    END;

    -- Start transaction
    START TRANSACTION;


    -- Open cursor
    OPEN allPendingTickets; 

    read_loop: LOOP 

    	FETCH allPendingTickets
		INTO bookingId, eventId, eventTicketTypeId, totalQuantity; 
		IF done THEN 
			LEAVE read_loop;
        END IF;


        -- lock the row
	    SELECT COUNT(id) AS affectedRowCount
	    FROM events_tickets
	    WHERE id = eventTicketTypeId 
	    	AND event_id = eventId 
	    FOR UPDATE;


        -- Update hold quantity
    	UPDATE events_tickets
    	SET hold_quantity = hold_quantity - totalQuantity
    	WHERE id = eventTicketTypeId 
            AND event_id = eventId;


        -- delete hold bookings
        DELETE FROM users_bookings WHERE booking_id = bookingId;

	END LOOP;

	-- Close cursor
	CLOSE allPendingTickets;

     -- Commit transaction
    COMMIT;

END`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE delete_all_pending_bookings`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE delete_all_pending_bookings(
	IN allowedBookingHoldTime INT,
	IN currentDateTime DATETIME
) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER

BEGIN
    DECLARE done INT DEFAULT 0; 
    DECLARE bookingId BIGINT; 
    DECLARE eventId BIGINT; 
    DECLARE eventTicketTypeId BIGINT; 
    DECLARE totalQuantity INT;


    -- Fetch all pending tickets whose hold time exceeds the allowed hold time 
    DECLARE allPendingTickets CURSOR FOR
    SELECT
        ub.booking_id,
        b.event_id,
        b.event_ticket_type_id,
        b.total_quantity
    FROM users_bookings ub
    INNER JOIN bookings b ON ub.booking_id = b.booking_id
    WHERE
        TIMESTAMPDIFF(
            SECOND,
            tickets_hold_from,
            timestamp(currentDateTime)) > allowedBookingHoldTime AND ub.booking_status = 0; 

	DECLARE CONTINUE HANDLER FOR NOT FOUND
    SET done = 1;
    
    -- Open cursor
    OPEN allPendingTickets; 

    read_loop: LOOP 

    	FETCH allPendingTickets
		INTO bookingId, eventId, eventTicketTypeId, totalQuantity; 
		IF done THEN 
			LEAVE read_loop;
        END IF;


        -- lock the row
	    SELECT COUNT(id) AS affectedRowCount
	    FROM events_tickets
	    WHERE events_tickets.id = eventTicketTypeId 
	    	AND events_tickets.event_id = eventId 
	    FOR UPDATE;


        -- Update hold quantity
    	UPDATE events_tickets
    	SET hold_quantity = hold_quantity - totalQuantity
    	WHERE id = eventTicketTypeId 
            AND event_id = eventId;


        -- delete hold bookings
        DELETE FROM users_bookings WHERE booking_id = bookingId;

	END LOOP;

	-- Close cursor
	CLOSE allPendingTickets;

END`)
        });
};
