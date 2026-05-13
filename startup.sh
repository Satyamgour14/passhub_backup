#!/bin/bash

# Install Node.js dependencies
echo "*************************************INSTALLING PACKAGES...*************************************"
npm install

# Enable error handling
set -e

# Update package lists
echo "*************************************UPDATING PACKAGE LISTS...*************************************"
apt-get update

# Install necessary dependencies
echo "*************************************INSTALLING WGET AND GNUPG...*************************************"
apt-get install -y wget gnupg

# Add Google's signing key
echo "*************************************ADDING GOOGLE'S SIGNING KEY...*************************************"
wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add -

# Add Chrome's repository to the sources list
echo "*************************************ADDING CHROME REPOSITORY...*************************************"
sh -c 'echo "deb http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list'

# Update package lists again
echo "*************************************UPDATING PACKAGE LISTS AGAIN...*************************************"
apt-get update

# Install Google Chrome
echo "*************************************INSTALLING GOOGLE CHROME...*************************************"
apt-get install -y google-chrome-stable

# Run migrations after dependencies are installed
echo "*************************************RUNNING MIGRATIONS FOR ALL DATABASES...*************************************"
node knex_migrate.js latest

#start the server
echo "*************************************SERVER STARTUP*************************************"
npm start

echo "*************************************STARTUP SCRIPT COMPLETED.*************************************"