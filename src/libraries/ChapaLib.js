import { Chapa } from 'chapa-nodejs';
import commonConstants from '~/constants/commonConstants';

/**
 *  Chapa Payment Gateway Library
 */
class ChapaLib {
    constructor({ AzureKeyVault, logger, commonHelpers }) {
        this.commonHelpers = commonHelpers;
        this.azureKeyVault = AzureKeyVault;
        this.logger = logger;
        this.chapa = null;
        this.config = null;
    }

    /**
     * initialize chapa configuration
     */
    async initialize() {
        try {
            if (!this.chapa) {
                var secretKey = await this.azureKeyVault.getKeyVaultValue(commonConstants.CHAPA.SECRET_KEY)
                this.chapa = new Chapa({ secretKey });
            }

            if (!this.config) {
                this.config = {
                    headers: {
                        Authorization: `Bearer ${secretKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            }
        } catch (error) {
            this.logger.error('Chapa Initialization failed:', error);
        }
    }


    /**
     * initialize transaction and get checkout url
     * @param {*} initializeData 
     * @returns 
     */
    async initializeTransaction(initializeData) {
        try {
            await this.initialize();

            // Generate transaction reference
            const tx_ref = await this.chapa.genTxRef({
                prefix: 'PHTX', // defaults to `TX`
                size: 20, // defaults to `15`
            });

            // chapa redirect you to this url when payment is successful
            const CALLBACK_URL = `${process.env.ASSETS_URL_BASE}/${process.env.CHAPA_CALLBACK_URL}`;
            const RETURN_URL = `${process.env.ASSETS_URL_BASE}/${process.env.CHAPA_RETURN_URL}`;

            initializeData.tx_ref = tx_ref;
            initializeData.callback_url = CALLBACK_URL + tx_ref;
            initializeData.return_url = RETURN_URL;

            // Initialize payment with Chapa
            const response = await this.chapa.initialize(initializeData);

            // Return response based on Chapa's status
            if (response.status === 'success') {
                return {
                    status: true,
                    data: response
                }
            } else {
                return {
                    status: false
                }
            }

        } catch (error) {
            // Log error if initialization fails and return false status
            this.logger.error("Chapa payment initialization failed", error);
            return {
                status: false
            }
        }
    }

    /**
     * verify transaction
     * @param {*} transRef transaction reference
     * @returns 
     */
    async verifyPayment(transRef) {
        try {
            await this.initialize();

            const response = await this.chapa.verify({ tx_ref: transRef });
            // Return response based on Chapa's status
            if (response.status === 'success') {
                return {
                    status: true,
                    data: response.data
                }
            } else {
                // Handle the case where the response indicates a failure
                this.logger.error(`Chapa payment verification failed for transaction reference ID: ${transRef}. Message: ${response.message}`);
                return {
                    status: false
                }
            }

        } catch (error) {
            // Log error if payment verification fails
            this.logger.error(`Chapa payment verification failed for transaction reference ID: ${transRef}.`, error.message);
            return {
                status: false
            }
        }

    }

}

module.exports = ChapaLib;