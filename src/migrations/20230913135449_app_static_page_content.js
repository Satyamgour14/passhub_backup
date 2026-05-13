/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable("app_static_page_content", function (table) {
        table.specificType("id", "int(10) NOT NULL AUTO_INCREMENT").primary().comment("primary key");
        table.string("page_type", 50).notNullable().comment("ex:- privacy_policy/term_and_condition");
        table.longtext("page_content").collate("utf8mb4_general_ci");
        table.tinyint("status", 1).defaultTo(null).comment("0:inactive, 1:active");
        table.dateTime("created_at").defaultTo(knex.fn.now());
        table.specificType("created_by", "int(10) NOT NULL").comment("FK->admin.id");
        table.foreign("created_by").references("id").inTable("admin").onDelete("CASCADE").onUpdate("NO ACTION");
        table.dateTime("updated_at").defaultTo(null);
        table.specificType("updated_by", "int(10) NULL").comment("FK->admin.id");
        table.foreign("updated_by").references("id").inTable("admin");
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable("app_static_page_content");
};
