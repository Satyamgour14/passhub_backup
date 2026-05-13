import Stripe from 'stripe';
import commonConstants from "../constants/commonConstants";

/**
 *  Stripe Payment Gateway Library
 */
class StripeLib {
  constructor({ commonHelpers, AzureKeyVault, logger }) {
    this.commonHelpers = commonHelpers;
    this.azureKeyVault = AzureKeyVault;
    this.logger = logger;
    this.stripe = null;
  }

  async initialize() {
    try {
      // get stripe key from azure KeyVault
      if (!this.stripe) {
        let secretKey = await this.azureKeyVault.getKeyVaultValue(commonConstants.STRIPE.SECRET_KEY);
        this.stripe = new Stripe(secretKey);
      }
    } catch (error) {
      this.logger.error('Stripe Initialization failed:', error);
    }
  }

  async createCustomer(customerEmailAddress) {
    await this.initialize();
    return this.stripe.customers
      .create({
        email: customerEmailAddress,
      })
      .then((customer) => {
        return customer;
      })
      .catch((error) => {
        this.logger.error("Error in createCustomer", error);
        return error;
      });
  }

  /**
   * Delete card
   * @param {*} customerId
   * @param {*} cardId
   * @returns
   */
  async deleteCard(customerId, cardId) {
    await this.initialize();
    return this.stripe.customers
      .deleteSource(customerId, cardId)
      .then((confirmation) => {
        let res = {
          status: true,
          data: confirmation,
        };
        return res;
      })
      .catch((error) => {
        let res = {
          status: false,
          data: error,
        };
        return res;
      });
  }

  async createCard(customerId, token) {
    await this.initialize();
    let cardObject = {
      source: token,
    };
    return this.stripe.customers
      .createSource(customerId, cardObject)
      .then((confirmation) => {
        let res = {
          status: true,
          data: confirmation,
        };
        return res;
      })
      .catch((error) => {
        let res = {
          status: false,
          data: error,
        };
        return res;
      });
  }

  async cardToken(cardData) {
    await this.initialize();
    let payObject = {
      card: cardData,
      // Data should be in this format.
      // card: {
      //     number: '4242424242424242',
      //     exp_month: 4,
      //     exp_year: 2021,
      //     cvc: '314',
      // },
    };
    return this.stripe.tokens
      .create(payObject)
      .then((token) => {
        let res = {
          status: true,
          data: token,
        };
        return res;
      })
      .catch((error) => {
        let res = {
          status: false,
          data: error,
        };
        return res;
      });
  }

  //create payment intent
  async createIntent(amount, currency, customer_id, source) {
    await this.initialize();
    // if payment method card
    return this.stripe.paymentIntents
      .create({
        payment_method_types: ["card"],
        // amount: (Number(amount)*100).toFixed(2),
        amount: Math.round(amount * 100), //convert to cents
        currency: currency,
        customer: customer_id,
        payment_method: source,
        // 'payment_method_options[card][request_three_d_secure]': 'any'
      })
      .then((confirmation) => {
        let res = {
          status: true,
          data: confirmation,
        };
        return res;
      })
      .catch((error) => {
        let res = {
          status: false,
          data: error,
        };
        return res;
      });
  }

  //retrive payment
  async retrivePaymentIntents(id) {
    await this.initialize();
    return this.stripe.paymentIntents
      .retrieve(id)
      .then((confirmation) => {
        let res = {
          status: true,
          data: confirmation,
        };

        return res;
      })
      .catch((error) => {
        let res = {
          status: false,
          data: error,
        };
        return res;
      });
  }


  /**
   * Retrive card list
   * @param {*} id
   * @param {*} paymentMethod
   * @returns
   */
  async retriveCards(customerId) {
    try {
      await this.initialize();
      const customer = await this.stripe.customers.retrieve(customerId, {
        expand: ["sources"],
      });

      // Get the default source ID from the customer
      const defaultSourceId = customer.default_source;

      const cards = customer.sources.data.filter(
        (source) => source.object === "card"
      );

      // Add a flag to each card object indicating if it's the default card
      const cardsWithDefaultFlag = cards.map((card) => ({
        ...card,
        isDefault: card.id === defaultSourceId,
      }));

      let res = {
        status: true,
        data: cardsWithDefaultFlag,
      };

      return res;
    } catch (error) {
      let res = {
        status: false,
        data: error,
      };
      return res;
    }
  }

  /**
   * Function to check is provided card_id,
   * is belongs to the user or not.
   * @param {*} customerId
   * @param {*} cardId
   * @returns
  */
  async validateCardBelongsToUser(customerId, cardId) {
    try {
      await this.initialize();

      const customer = await this.stripe.customers.retrieve(customerId, {
        expand: ['sources'],
      });

      const cardExists = customer.sources.data.some(card => card.id === cardId && card.object === 'card');

      return cardExists;
    } catch (error) {

      let res = {
        status: false,
        data: error
      };
      return res;
    }
  }


  /**
   * Function to check if card already exists with the same last4 digits.
   * @param {string} customerID - Stripe customer ID.
   * @param {string} newCardLast4 - Last 4 digits of the new card.
   * @returns {boolean} - Returns true if the card doesn't exist, false otherwise.
   */
  async isCardExist(customerID, newCardLast4) {
    try {
      await this.initialize();
      const paymentMethods = await this.stripe.paymentMethods.list({
        customer: customerID,
        type: 'card', // Filter for card payment methods
      });

      return !paymentMethods.data.some((card) => card.card.last4 === newCardLast4);
    } catch (error) {
      // Handle errors here
      console.error('Error checking card existence:', error);
      return false; // Return false in case of an error
    }
  }

  // Function to verify if a card token is valid
  async verifyCardToken(cardToken) {
    try {
      await this.initialize();
      // Retrieve card details using the card token
      const card = await this.stripe.tokens.retrieve(cardToken);

      // Check if the retrieved object is of type 'card'
      if (card && card.type === 'card') {
        // Card token is valid
        return {
          status: true,
          data: card,
        };
      } else {
        // Card token is not valid
        return {
          status: false,
        };
      }
    } catch (error) {
      // Handle any errors that occurred during the verification
      return {
        status: false,
        data: error,
      };
    }
  }

  // Funtion to fetch card details
  async getCardDetails(customerId, cardId) {
    try {
      await this.initialize();
      const card = await this.stripe.customers

        .retrieveSource(customerId, cardId)
        .then((confirmation) => {
          let res = {
            status: true,
            data: confirmation,
          };
          return res;
        })
        .catch((error) => {
          let res = {
            status: false,
            data: error,
          };
          return res;
        });
      return card;
    } catch (error) {
      console.error('Error retrieving card details:', error);
      throw error;
    }
  }




}

module.exports = StripeLib;