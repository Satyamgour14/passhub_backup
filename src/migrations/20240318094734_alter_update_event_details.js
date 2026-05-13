/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS update_event_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_event_details(
            IN eventName VARCHAR(255), 
            IN description VARCHAR(500), 
            IN coverImage VARCHAR(550), 
            IN startDate DATE,
            IN endDate DATE,
            IN startAt TIME,
            IN endAt TIME,
            IN address VARCHAR(300),
            IN latitude DECIMAL(11, 8),
            IN longitude DECIMAL(11, 8),
            IN ticketPurchaseEndDate DATE,
            IN whereEventId INT)
            NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN 
                UPDATE events 
                SET event_name = eventName, 
                    description = description,
                    cover_image = coverImage,
                    start_date = startDate,
                    end_date = endDate,
                    start_at = startAt,
                    end_at = endAt,
                    address = address,
                    latitude = latitude,
                    longitude = longitude,
                    ticket_purchase_end_date = ticketPurchaseEndDate
                WHERE id = whereEventId;
            END`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE update_event_details`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE update_event_details(
                IN eventName VARCHAR(255), 
                IN description VARCHAR(500), 
                IN coverImage VARCHAR(550), 
                IN startDate DATE,
                IN endDate DATE,
                IN startAt TIME,
                IN endAt TIME,
                IN address VARCHAR(300),
                IN latitude DECIMAL(11, 8),
                IN longitude DECIMAL(11, 8),
                IN ticketPurchaseEndDate DATE,
                IN currencyId INT,
                IN whereEventId INT)
                NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
                BEGIN 
                    UPDATE events 
                    SET event_name = eventName, 
                        description = description,
                        cover_image = coverImage,
                        start_date = startDate,
                        end_date = endDate,
                        start_at = startAt,
                        end_at = endAt,
                        address = address,
                        latitude = latitude,
                        longitude = longitude,
                        ticket_purchase_end_date = ticketPurchaseEndDate,
                        currency_id = currencyId
                    WHERE id = whereEventId;
                END`);
        })
};