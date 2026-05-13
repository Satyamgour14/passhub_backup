exports.up = async function(knex) {
    // Drop the foreign key constraint
    await knex.schema.alterTable('users_segments', (table) => {
      table.dropForeign('segmentTemplate', 'users_segments_segmenttemplate_foreign');
    });
  
    // Rename the column
    await knex.schema.alterTable('users_segments', (table) => {
      table.renameColumn('segmentTemplate', 'segment');
    });
  
    // Re-add the foreign key constraint with the new column name
    await knex.schema.alterTable('users_segments', (table) => {
      table
        .foreign('segment')
        .references('segment')
        .inTable('segments')
        .onDelete('CASCADE');
    });
  };
  
  exports.down = async function(knex) {
    // Drop the foreign key constraint
    await knex.schema.alterTable('users_segments', (table) => {
      table.dropForeign('segment', 'users_segments_segment_foreign');
    });
  
    // Rename the column back to its original name
    await knex.schema.alterTable('users_segments', (table) => {
      table.renameColumn('segment', 'segmentTemplate');
    });
  
    // Re-add the original foreign key constraint
    await knex.schema.alterTable('users_segments', (table) => {
      table
        .foreign('segmentTemplate')
        .references('segment')
        .inTable('segments')
        .onDelete('CASCADE');
    });
  };
  