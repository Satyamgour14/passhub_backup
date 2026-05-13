/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS create_user_booking`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE create_user_booking(
                IN bookingData JSON, 
                IN ticketData JSON,
                OUT booking_id INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        
        DECLARE i INT DEFAULT 0;
        DECLARE ticketCount INT DEFAULT JSON_LENGTH(ticketData);

        DECLARE EXIT HANDLER FOR SQLEXCEPTION
        BEGIN
            ROLLBACK;
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error occurred during insertion. Transaction rolled back.';
        END;

        START TRANSACTION;

        INSERT INTO users_bookings (
            user_id,
            booking_status,
            tickets_hold_from
        )
        VALUES (
            JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.userId')),
            JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.bookingStatus')),
            JSON_UNQUOTE(JSON_EXTRACT(bookingData, '$.ticketsHoldFrom'))
        );

        -- Get the last inserted booking ID
        SET booking_id = LAST_INSERT_ID();

        -- Insert into bookings
        WHILE i < ticketCount DO
        INSERT INTO bookings (
            booking_id,
            event_id,
            event_ticket_type_id,
            total_quantity,
            price_of_ticket
        )
        VALUES (
            booking_id,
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
    return knex.raw(`DROP PROCEDURE create_user_booking`);
};