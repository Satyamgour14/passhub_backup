/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS add_ticket`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE add_ticket(
            IN eventId INT,
            IN ticketType VARCHAR(255) , 
            IN quantity INT, 
            IN maxTicketPerPerson INT, 
            IN price FLOAT(8,2), 
            IN description VARCHAR(255), 
            IN createdOn DATETIME,
            OUT return_id INT
            )
        BEGIN
        INSERT INTO events_tickets (
            event_id, 
            ticket_type,
            quantity,
            max_ticket_per_person,
            price,
            description,
            created_on
            ) 
        VALUES (
            eventId, 
            ticketType, 
            quantity, 
            maxTicketPerPerson, 
            price, 
            description, 
            createdOn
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
    return knex.raw(`DROP PROCEDURE add_ticket`)
};
