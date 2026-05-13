/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.raw(`DROP PROCEDURE IF EXISTS save_users_transaction`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE save_users_transaction(
            IN userId INT,
            IN transactionType INT,
            IN amount FLOAT,
            IN processingFee FLOAT,
            IN totalAmount FLOAT,
            IN transactionDatetime DATETIME,
            IN paymentMethod INT,
            IN paymentStatus INT,
            IN transationKey VARCHAR(100),
            OUT return_id INT
        ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
        BEGIN

        INSERT INTO users_transactions (
            user_id,
            transaction_type, 
            amount, 
            processing_fee, 
            total_amount, 
            transaction_datetime, 
            payment_method, 
            payment_status, 
            transation_key
            ) 
            VALUES (
                userId, 
                transactionType, 
                amount, 
                processingFee, 
                totalAmount, 
                transactionDatetime, 
                paymentMethod, 
                paymentStatus, 
                transationKey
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
    return knex.raw(`DROP PROCEDURE save_users_transaction`)
        .then(() => {
            return knex.raw(`CREATE PROCEDURE save_users_transaction(
                IN userId INT,
                IN transactionType INT,
                IN amount FLOAT,
                IN processingFee FLOAT,
                IN totalAmount FLOAT,
                IN transactionDatetime DATETIME,
                IN paymentMethod INT,
                IN paymentStatus INT,
                IN transationKey INT,
                OUT return_id INT
            ) NOT DETERMINISTIC CONTAINS SQL SQL SECURITY DEFINER 
            BEGIN

            INSERT INTO users_transactions (
                user_id,
                transaction_type, 
                amount, 
                processing_fee, 
                total_amount, 
                transaction_datetime, 
                payment_method, 
                payment_status, 
                transation_key
                ) 
                VALUES (
                    userId, 
                    transactionType, 
                    amount, 
                    processingFee, 
                    totalAmount, 
                    transactionDatetime, 
                    paymentMethod, 
                    paymentStatus, 
                    transationKey
                );

                SET return_id = LAST_INSERT_ID();
            
            END`);
        })
};
