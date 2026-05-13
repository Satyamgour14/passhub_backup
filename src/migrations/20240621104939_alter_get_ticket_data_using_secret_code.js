/**
 * unique_record_id column droped so using id(primary-key) as a uniqueRecordId
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_ticket_data_using_secret_code`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_ticket_data_using_secret_code(
                IN whereSecretCode VARCHAR(100)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            BEGIN
            SELECT
                events.organization_id,
                users_tickets.is_scanned
            FROM
                users_tickets
                LEFT JOIN events ON events.id = users_tickets.event_id
            WHERE users_tickets.id = whereSecretCode;
            END`)}
    )
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.raw(`DROP PROCEDURE get_ticket_data_using_secret_code`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_ticket_data_using_secret_code(
                IN whereSecretCode VARCHAR(100)
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER
            BEGIN
            SELECT
                events.organization_id,
                users_tickets.is_scanned
            FROM
                users_tickets
                LEFT JOIN events ON events.id = users_tickets.event_id
            WHERE users_tickets.unique_record_id = whereSecretCode;
            END`)}
    )
};
