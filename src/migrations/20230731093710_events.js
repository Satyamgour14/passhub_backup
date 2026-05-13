/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
      .createTable('events', function (table) {
          table.specificType('id', 'int(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
          table.specificType('organizer_id', 'bigint(10) NOT NULL').comment('FK->users.id');
          table.foreign('organizer_id').references('id').inTable('users').onDelete('CASCADE').onUpdate('NO ACTION');
          table.string('event_name', 100).collate('utf8mb4_general_ci').notNullable();
          table.string('description', 500).collate('utf8mb4_general_ci').notNullable();
          table.string('cover_image', 100).collate('utf8mb4_general_ci').notNullable();
          table.date('start_date').notNullable();
          table.date('end_date').notNullable();
          table.time('start_at').notNullable();
          table.time('end_at').notNullable();
          table.string('address', 255).collate('utf8mb4_general_ci').notNullable();
          table.decimal('latitude', 11, 8).notNullable();
          table.decimal('longitude', 11, 8).notNullable();
          table.tinyint('event_type', 1).comment("0:free, 1:paid");
          table.date('ticket_purchase_end_date').notNullable();
          table.tinyint('status', 1).defaultTo(0).comment("0:drafted, 1:published");
          table.specificType('created_by', 'bigint(10) NOT NULL').comment('FK->users.id');
          table.foreign('created_by').references('id').inTable('users');
          table.dateTime('created_on').defaultTo(knex.fn.now());
          table.tinyint('fund_released', 1).defaultTo(0).comment('0:no, 1:yes');
          table.tinyint('is_deleted', 1).defaultTo(0).comment("0:no, 1:yes");
          table.specificType('deleted_by_admin', 'int(10)').defaultTo(null).comment('FK->admin.id');
          table.foreign('deleted_by_admin').references('id').inTable('admin');
          table.specificType('deleted_by', 'bigint(10)').defaultTo(null).comment('FK->users.id');
          table.foreign('deleted_by').references('id').inTable('users');
          table.dateTime('deleted_at').defaultTo(null);
          table.integer('view_count', 10).defaultTo(0);
      })
      .then(() => {
        return knex.raw('ALTER TABLE `events` ADD UNIQUE `event_name_idx` (`event_name`)')
      });
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
    return knex.schema.dropSchema("events")
  };
  