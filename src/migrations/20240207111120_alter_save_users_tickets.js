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
                IN isShared TINYINT(1),
                IN sharedToEmail VARCHAR(50),
                IN sharedAt DATETIME,
                OUT return_id INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN

            INSERT INTO users_tickets (
                unique_record_id,
                booked_by, 
                booking_id, 
                qr_code_filename, 
                event_id, 
                event_ticket_type_id,
                is_shared,
                shared_to_email,
                shared_at
            ) 
            VALUES (
                uniqueRecordId,
                bookedBy,
                bookingId,
                qrCodeFilename,
                eventId,
                eventTicketTypeId,
                isShared,
                sharedToEmail,
                sharedAt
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
