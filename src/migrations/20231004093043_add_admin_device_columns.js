/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable("admin", function (table) {
        table.string('device_id', 100).defaultTo(null).comment('unique device id').after("profile_img_relative_path");
        table.string('device_token', 200).defaultTo(null).comment('FCM token use from notification').after("device_id");
        table.tinyint('device_type', 1).defaultTo('1').comment("1:android, 2:ios: 3:web").after("device_token");
    });
  };
  
  /**
   * @param { import("knex").Knex } knex
   * @returns { Promise<void> }
   */
  exports.down = function(knex) {
      return knex.schema.table('admin', function(table){
          table.dropColumn("device_id");
          table.dropColumn("device_token");
          table.dropColumn("device_type");
      });
  };
  
