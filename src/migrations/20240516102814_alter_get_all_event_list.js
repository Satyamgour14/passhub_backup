/**
 * Increase startDate, endDate, startAt, endAt key
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS get_all_event_list`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_all_event_list(IN eventStatusValue VARCHAR(2), IN fetchCount VARCHAR(2), IN searchValue VARCHAR(100), IN startDateValue VARCHAR(20), IN endDateValue VARCHAR(20), IN fundReleaseValue VARCHAR(4), IN organizerIdValue VARCHAR(20), IN pastOrUpcommingValue VARCHAR(2), IN startValue VARCHAR(20), IN limitValue VARCHAR(20), IN currentDateValue DATE) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            DECLARE sql_query TEXT;
        
            IF fetchCount = 1 THEN
        
                SET @sql_query = 'SELECT COUNT(events.id) AS event_count ';
            ELSE
        
                SET @sql_query = '
                    SELECT 
                        events.id,
                        events.event_name as eventName,
                        events.address as location,
                        IFNULL(MIN(events_tickets.price), 0) minPrice,
                        IFNULL(MAX(events_tickets.price), 0) maxPrice,
                        SUM(events_tickets.price * events_tickets.booked_quantity) AS totalSales,
                        events.start_date as startDate,
                        events.end_date as endDate,
                        events.start_at as startAt,
                        events.end_at as endAt,
                        events.fund_released as fundReleased,
                        CONCAT(users.first_name, " ", users.last_name) userName,
                        events.cover_image as coverImage 
                    ';
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, 'FROM events LEFT JOIN users ON users.id = events.organizer_id ');
        
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, 'LEFT JOIN events_tickets ON events_tickets.event_id = events.id ');
            END IF;

            SET @sql_query = CONCAT(@sql_query, 'WHERE events.status = ', eventStatusValue ,' AND events.is_deleted = 0  ');
        
            IF startDateValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.start_date >= '", startDateValue, "' ");
            END IF;   
            
            IF endDateValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.end_date <= '", endDateValue, "' ");
            END IF;
            
            IF pastOrUpcommingValue = "1" THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.end_date >= '", currentDateValue, "' ");
            END IF;
            
            IF pastOrUpcommingValue = "0" THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.end_date < '", currentDateValue, "' ");
            END IF;
            
            IF searchValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND (events.event_name LIKE '%", searchValue, "%' COLLATE utf8mb4_general_ci 
                        OR users.first_name LIKE '%", searchValue, "%' 
                        OR users.last_name LIKE '%", searchValue, "%' 
                        OR events.address LIKE '%", searchValue, "%')");                                    
            END IF;
            
            IF fundReleaseValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.fund_released = '", fundReleaseValue, "' ");
            END IF;
            
            IF organizerIdValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.organizer_id = '", organizerIdValue, "' ");
            END IF;
            
            IF fetchCount != 1 THEN                  
                SET @sql_query = CONCAT(@sql_query, " GROUP BY events.id ORDER BY events.start_date DESC");
            END IF;
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', startValue ,' ');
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
    return knex.raw(`DROP PROCEDURE get_all_event_list`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE get_all_event_list(IN eventStatusValue VARCHAR(2), IN fetchCount VARCHAR(2), IN searchValue VARCHAR(100), IN startDateValue VARCHAR(20), IN endDateValue VARCHAR(20), IN fundReleaseValue VARCHAR(4), IN organizerIdValue VARCHAR(20), IN pastOrUpcommingValue VARCHAR(2), IN startValue VARCHAR(20), IN limitValue VARCHAR(20), IN currentDateValue DATE) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER BEGIN
            DECLARE sql_query TEXT;
        
            IF fetchCount = 1 THEN
        
                SET @sql_query = 'SELECT COUNT(events.id) AS eventCount ';
            ELSE
        
                SET @sql_query = '
                    SELECT 
                        events.id,
                        events.event_name as eventName,
                        events.address as location,
                        IFNULL(MIN(events_tickets.price), 0) minPrice,
                        IFNULL(MAX(events_tickets.price), 0) maxPrice,
                        CONCAT(
                            IFNULL(MIN(events_tickets.price), 0),
                            " - ",
                            IFNULL(MAX(events_tickets.price), 0)
                        ) priceRange,
                        SUM(events_tickets.price * events_tickets.booked_quantity) AS totalSales,
                        CONCAT(events.start_at, " - ", events.end_at) timing,
                        CONCAT(DATE_FORMAT(events.start_date, "%d-%m-%Y"), " ", events.start_at) startDate,
                        CONCAT(DATE_FORMAT(events.end_date, "%d-%m-%Y"), " ", events.end_at) endDate,
                        events.fund_released as fundReleased,
                        CONCAT(users.first_name, " ", users.last_name) userName,
                        events.cover_image as coverImage
                    ';
            END IF;
        
            SET @sql_query = CONCAT(@sql_query, 'FROM events LEFT JOIN users ON users.id = events.organizer_id ');
        
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, 'LEFT JOIN events_tickets ON events_tickets.event_id = events.id ');
            END IF;

            SET @sql_query = CONCAT(@sql_query, 'WHERE events.status = ', eventStatusValue ,' AND events.is_deleted = 0  ');
        
            IF startDateValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.start_date >= '", startDateValue, "' ");
            END IF;   
            
            IF endDateValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.end_date <= '", endDateValue, "' ");
            END IF;
            
            IF pastOrUpcommingValue = "1" THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.end_date >= '", currentDateValue, "' ");
            END IF;
            
            IF pastOrUpcommingValue = "0" THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.end_date < '", currentDateValue, "' ");
            END IF;
            
            IF searchValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND (events.event_name LIKE '%", searchValue, "%' COLLATE utf8mb4_general_ci 
                        OR users.first_name LIKE '%", searchValue, "%' 
                        OR users.last_name LIKE '%", searchValue, "%' 
                        OR events.address LIKE '%", searchValue, "%')");                                    
            END IF;
            
            IF fundReleaseValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.fund_released = '", fundReleaseValue, "' ");
            END IF;
            
            IF organizerIdValue != '' THEN
                SET @sql_query = CONCAT(@sql_query, " AND events.organizer_id = '", organizerIdValue, "' ");
            END IF;
            
            IF fetchCount != 1 THEN                  
                SET @sql_query = CONCAT(@sql_query, " GROUP BY events.id ORDER BY events.start_date DESC");
            END IF;
            
            IF fetchCount != 1 THEN
                SET @sql_query = CONCAT(@sql_query, ' LIMIT ', limitValue, ' OFFSET ', startValue ,' ');
            END IF;
        
            PREPARE final_query FROM @sql_query;
            EXECUTE final_query;
            DEALLOCATE PREPARE final_query;
        END`);
        })
};