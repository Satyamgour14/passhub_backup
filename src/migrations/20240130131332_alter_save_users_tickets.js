/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS save_users_tickets`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE save_users_tickets(
                IN uniqueRecordId VARCHAR(100), 
                IN bookedBy INT, 
                IN bookingId INT, 
                IN qrCodeFilename VARCHAR(550), 
                IN eventId INT, 
                IN eventTicketTypeId INT,
                OUT return_id INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN

        INSERT INTO users_tickets (
            unique_record_id,
            booked_by, 
            booking_id, 
            qr_code_filename, 
            event_id, 
            event_ticket_type_id
            ) 
            VALUES (
                uniqueRecordId,
                bookedBy,
                bookingId,
                qrCodeFilename,
                eventId,
                eventTicketTypeId
            );

            SET return_id = LAST_INSERT_ID();
        
        END`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE save_users_tickets`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE save_users_tickets(
            IN uniqueRecordId INT, 
            IN bookedBy INT, 
            IN bookingId INT, 
            IN qrCodeFilename INT, 
            IN eventId INT, 
            IN eventTicketTypeId INT,
            OUT return_id INT
    ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
    BEGIN

    INSERT INTO users_tickets (
        unique_record_id,
        booked_by, 
        booking_id, 
        qr_code_filename, 
        event_id, 
        event_ticket_type_id
        ) 
        VALUES (
            uniqueRecordId,
            bookedBy,
            bookingId,
            qrCodeFilename,
            eventId,
            eventTicketTypeId
        );

        SET return_id = LAST_INSERT_ID();
    
    END`);
    })
};
