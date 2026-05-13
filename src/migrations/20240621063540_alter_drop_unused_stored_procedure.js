/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {

    const procedures = [
        'fetch_users_single_ticket_booking_record',
        'save_ticket_booking_record',
        'update_ticket_booking_quantity',
        'update_ticket_hold_from_datetime',
        'delete_pending_ticket_booking_record',
        'fetch_last_booking_id',
        'fetch_last_pending_ticket_booking_id',
        'get_confirm_booked_tickets',
        'save_users_tickets',
        'confirm_pending_tickets',
        'update_users_pending_bookings'
    ];

    for (const procedure of procedures) {
        await knex.raw(`DROP PROCEDURE IF EXISTS ${procedure}`);
    }

};


/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

};
