import firebaseAdmin from 'firebase-admin';
import serviceAccount from '../../serviceAccountKey.json';

/**
 *  Stripe Payment Gateway Library
 */
class NotificationLib {

  constructor({ logger }) {
    this.logger = logger;
    this.firebaseAdmin = null;
    this.initialize();
  }

  async initialize() {
    try {
      if (!this.firebaseAdmin) {
        this.firebaseAdmin = firebaseAdmin.initializeApp({
          credential: firebaseAdmin.credential.cert(serviceAccount),
        });
      }
    } catch (error) {
      this.logger.error('Firebase Initialization failed:', error);
    }
  }

  async sendSingleNotification(token, notificationPayload) {

    const message = {
      aps: {
        "content-available": 1
      },
      data: notificationPayload.additionalData,
      notification: {
        title: notificationPayload.title,
        body: notificationPayload.body,
      }
    };

    try {
      await this.firebaseAdmin.messaging().send({
        ...message,
        token: token
      });
    } catch (error) {
      this.logger.error('Error sending single notification:', error);
      return error;
    }

  }

  async sendMulticastNotification(tokensArray, notificationPayload) {

    const message = {
      aps: {
        "content-available": 1
      },
      data: notificationPayload.additionalData,
      notification: {
        title: notificationPayload.title,
        body: notificationPayload.body,
      }
    };

    const chunkSize = 500;
    const tokenChunks = [];

    for (let i = 0; i < tokensArray.length; i += chunkSize) {
      tokenChunks.push(tokensArray.slice(i, i + chunkSize));
    }

    // Helper function for exponential backoff
    const delayFun = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    for (let chunk of tokenChunks) {
      let retries = 0;
      let maxRetries = 3;
      let success = false;

      while (retries < maxRetries && !success) {
        try {
          const response = await this.firebaseAdmin.messaging().sendEachForMulticast({
            ...message,
            tokens: chunk, // Use the chunk of tokens
          });

          if (response.failureCount > 0) {
            const failedTokens = [];

            response.responses.forEach((resp, idx) => {
              if (!resp.success && resp.error) {
                const statusCode = resp.error.errorInfo && resp.error.errorInfo.code;

                const clientErrorStatusCodes = [
                  'messaging/invalid-argument',
                  'messaging/registration-token-not-registered',
                  'messaging/mismatched-credential'
                ];

                if (clientErrorStatusCodes.includes(statusCode)) {
                  this.logger.error('Notification sending failed:', resp.error);
                } else {
                  failedTokens.push(chunk[idx]);
                }
              }
            });

            if (failedTokens.length > 0) {
              this.logger.error('Retrying failed tokens:', failedTokens);
              // Retry only failed tokens
              chunk = failedTokens;

              // Apply exponential backoff delay
              const delay = Math.pow(3, retries) * 10000; // delay time e.g., 10Sec, 30Sec, 90Sec etc.
              await delayFun(delay);
              retries += 1;
            } else {
              success = true; break;
            }
          } else {
            success = true; break;
          }
        } catch (error) {
          this.logger.error('Error sending multicast notification:', error);
          return error;
        }
      }

      if (!success) {
        this.logger.error('Max retries reached for chunk:', chunk);
      }
    }
  }

}
module.exports = NotificationLib;