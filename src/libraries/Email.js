import path from 'path';
import fs from 'fs';
import Handlebars from 'handlebars';
import commonConstants from '~/constants/commonConstants';

const { EmailClient } = require("@azure/communication-email");
// This code retrieves your connection string from an environment variable.
const connectionString = process.env['COMMUNICATION_SERVICES_CONNECTION_STRING'];
const client = new EmailClient(connectionString);
class Email {

    constructor({ AzureKeyVault }) {
        this.azureKeyVault = AzureKeyVault;
    }

    async sendEmail(mailOptions) {
        try {
            // Fetch email html content page path
            const templatePath = path.resolve(commonConstants.EMAIL_TEMPLATE_URL, `${mailOptions.template}.handlebars`);
            const templateBuffer = await fs.promises.readFile(templatePath);
            const templateStr = templateBuffer.toString('utf8');

            const handlebarsTemplate = Handlebars.compile(templateStr, { noEscape: true });
            const parsedHtml = handlebarsTemplate(mailOptions.context);
            // get email sender address from cache
            const emailSenderAddress = await this.azureKeyVault.getKeyVaultValue(commonConstants.EMAIL_SENDER_ADDRESS);
            if (!emailSenderAddress) {
                throw new Error('Email sender address not set in cache')
            }

            // Set email credentials.
            const emailOptions = {
                senderAddress: emailSenderAddress,
                content: {
                    subject: mailOptions.subject,
                    html: parsedHtml,
                },
                recipients: {
                    to: mailOptions.to
                }
            };


            // Check if attachments are provided
            if (mailOptions.attachments) {
                emailOptions.attachments = mailOptions.attachments;
            }

            // Send email by Azure Communication server.
            const poller = await client.beginSend(emailOptions);
            const response = await poller.pollUntilDone();

            return {
                status: true,
                response: response
            };

        } catch (error) {
            return {
                status: false,
                response: error
            };
        }

    }
}

module.exports = Email;