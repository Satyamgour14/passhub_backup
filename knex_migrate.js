/**
 * This code is written to migrate multiple databases using the same migration files.
 * Usage:
 *   node knex_migrate.js              --> prompts for command
 *   node knex_migrate.js latest      --> runs without prompt
 */

const prompt = require('prompt-sync')();
require('dotenv').config();
'use strict'

const Knex = require('knex');
const Promise = require('bluebird');
const extend = require('xtend');
const format = require('util').format;

const allowedCommands = ['list', 'latest', 'run'];

// Get command from CLI argument or prompt
let command = process.argv[2];
if (!command) {
    command = prompt('Enter the migrate command (list|latest|run(for seed)):');
}

if (!allowedCommands.includes(command)) {
    console.log("Invalid command!");
    process.exit(1);
}

if (command !== 'run') {
    console.log(`Running command: yarn knex migrate:${command}`);
} else {
    console.log(`Running command: yarn knex seed:${command}`);
}

const databases = ['main_db', 'test_db'];

const settings = {
    "main_db": {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        charset: process.env.DB_CHARSET,
        timezone: process.env.DB_TIMEZONE
    },
    "test_db": {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME_TEST,
        charset: process.env.DB_CHARSET,
        timezone: process.env.DB_TIMEZONE
    }
};

Promise.map(databases, function (database) {
    return {
        name: settings[database].database,
        settings: settings[database]
    }
})
    .bind({ clients: [] })
    .map(function (database) {
        const client = Knex({
            connection: database.settings,
            client: 'mysql'
        });
        this.clients.push(client);
        return extend(database, { knex: client });
    })
    .map(function (database) {
        if (command !== 'run') {
            return database.knex.migrate[command]({ directory: 'src/migrations' })
                .then(function (response) {
                    console.log('\n********************* Running', database.name, '***********************');
                    if (command === 'list') {
                        for (const completed of response[0]) {
                            console.log('Completed Migration %s', completed.name);
                        }
                        console.log('\n');
                        for (const pending of response[1]) {
                            console.log('Pending Migration %s', pending.file);
                        }
                    } else {
                        console.log('Migration completed for %s', database.name);
                    }
                });
        } else {
            return database.knex.seed.run({ directory: 'src/seeds' })
                .then(function () {
                    console.log('\n********************* Running', database.name, '***********************');
                    console.log('Seeds completed for', database.name);
                });
        }
    })
    .finally(function () {
        return Promise.map(this.clients, function (knex) {
            return knex.destroy();
        });
    })
    .catch(function (err) {
        console.log(err);
        process.exit(1);
    });
