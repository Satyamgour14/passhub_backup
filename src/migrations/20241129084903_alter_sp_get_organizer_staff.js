/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_organizer_staff`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_organizer_staff(IN organizerIdValue INT, IN limitValue INT, IN offsetValue INT, IN fetchCount INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            DECLARE sql_query TEXT;
            
            IF fetchCount = 1 THEN
                SET @sql_query = ' SELECT COUNT(organizer_staff_members.id) AS staffCount ';
            ELSE
                SET @sql_query = '
                    SELECT
                    organizer_staff_members.id,
                    organizer_staff_members.name,
                    organizer_staff_members.email as invitedEmail,
                    staffUser.email,
                    staffUser.user_image_relative_path,
                    organizer_staff_members.role,
                    organizer_staff_members.image_relative_path as image
                    ';
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, ' FROM users as organizer LEFT JOIN organizer_staff_members ON organizer_staff_members.organization_id = organizer.organization_id LEFT JOIN users as staffUser ON organizer_staff_members.member_user_id = staffUser.id');
            
            SET @sql_query = CONCAT(@sql_query, '
                WHERE organizer.id = ', organizerIdValue, '
            ');
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, " ORDER BY organizer_staff_members.id DESC");
            END IF;
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
            END IF;
        
            PREPARE final_query FROM @sql_query;
            EXECUTE final_query;
            DEALLOCATE PREPARE final_query;
        END`);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {

    return knex.raw(`DROP PROCEDURE get_organizer_staff`)
    .then(() => {
        return knex.raw(`CREATE PROCEDURE get_organizer_staff(IN organizerIdValue INT, IN limitValue INT, IN offsetValue INT, IN fetchCount INT) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            DECLARE sql_query TEXT;
            
            IF fetchCount = 1 THEN
                SET @sql_query = ' SELECT COUNT(organizer_staff_members.id) AS staffCount ';
            ELSE
                SET @sql_query = '
                    SELECT
                    organizer_staff_members.id,
                    organizer_staff_members.name,
                    organizer_staff_members.email,
                    organizer_staff_members.role,
                    organizer_staff_members.image_relative_path as image
                    ';
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, ' FROM users LEFT JOIN organizer_staff_members ON organizer_staff_members.organization_id = users.organization_id ');
            
            SET @sql_query = CONCAT(@sql_query, '
                WHERE users.id = ', organizerIdValue, '
            ');
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, " ORDER BY organizer_staff_members.id DESC");
            END IF;
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', offsetValue);
            END IF;
        
            PREPARE final_query FROM @sql_query;
            EXECUTE final_query;
            DEALLOCATE PREPARE final_query;
        END`);
    })
};
