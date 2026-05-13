/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_users_pending_bookings`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_users_pending_bookings(
                IN transactionId INT,
                IN bookedAt DATETIME,
                IN setBookingStatus INT,
                IN ticketsHoldFrom DATETIME, 
                IN updateBookingId INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN
        UPDATE users_bookings SET 
            transaction_id = transactionId,
            booked_at = bookedAt,
            booking_status = setBookingStatus,
            tickets_hold_from = ticketsHoldFrom
            
        WHERE booking_id = updateBookingId;

        END;`)
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE update_users_pending_bookings`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE update_users_pending_bookings(
            IN transactionId INT,
            IN bookedAt DATETIME,
            IN setBookingStatus INT,
            IN ticketsHoldFrom DATETIME, 
            IN userId INT, 
            IN eventId INT,
            IN bookingStatus INT
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    BEGIN
    UPDATE users_bookings SET 
        transaction_id = transactionId,
        booked_at = bookedAt,
        booking_status = setBookingStatus,
        tickets_hold_from = ticketsHoldFrom
        
    WHERE user_id = userId 
    AND event_id = eventId 
    AND booking_status = bookingStatus;

    END;`)
    });
};
