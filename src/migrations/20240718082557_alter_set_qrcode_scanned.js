/**
 * store the scanned_by value in DB
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.raw(`DROP PROCEDURE IF EXISTS set_qrcode_scanned`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE set_qrcode_scanned(
                IN userTicketId BIGINT, 
                IN scannedBy BIGINT, 
                IN scannedAtValue DATETIME
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            UPDATE users_tickets 
            SET is_scanned = 1, 
                scanned_by = scannedBy,
                scanned_at = scannedAtValue 
            WHERE id = userTicketId`
            );
        });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP PROCEDURE set_qrcode_scanned`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE set_qrcode_scanned(
                IN userTicketId BIGINT, 
                IN scannedAtValue DATETIME
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            
            UPDATE users_tickets 
            SET is_scanned = 1, 
                scanned_at = scannedAtValue 
            WHERE id = userTicketId`
        );
    });
};