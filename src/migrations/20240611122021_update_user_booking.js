/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_user_booking`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_user_booking(
                IN bookingData JSON, 
                IN ticketData JSON
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        DECLARE i INT DEFAULT 0;
        DECLARE ticketCount INT DEFAULT JSON_LENGTH(ticketData);
        DECLARE updatingBookingId INT DEFAULT JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.bookingId'));

        DECLARE EXIT HANDLER FOR SQLEXCEPTION
        BEGIN
            ROLLBACK;
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error occurred during updation. Transaction rolled back.';
        END;

        START TRANSACTION;
        UPDATE users_bookings 
        SET tickets_hold_from = JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.ticketsHoldFrom')) 
        WHERE booking_id = updatingBookingId;     

        -- deleting current records from bookings before data insertion
        DELETE FROM bookings WHERE booking_id = updatingBookingId;


        -- update booking quantity
        WHILE i < ticketCount DO
        INSERT INTO bookings (
            booking_id,
            event_id,
            event_ticket_type_id,
            total_quantity,
            price_of_ticket
        )
        VALUES (
            updatingBookingId,
            JSON_UNQUOTE(JSON_EXTRACT(ticketData, CONCAT('$[', i, '].eventId'))),
            JSON_UNQUOTE(JSON_EXTRACT(ticketData, CONCAT('$[', i, '].eventTicketTypeId'))),
            JSON_UNQUOTE(JSON_EXTRACT(ticketData, CONCAT('$[', i, '].totalQuantity'))),
            JSON_UNQUOTE(JSON_EXTRACT(ticketData, CONCAT('$[', i, '].priceOfTicket')))
        );

        SET i = i + 1;
        END WHILE;

        COMMIT;

    END`);
    });

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_user_booking`);
};