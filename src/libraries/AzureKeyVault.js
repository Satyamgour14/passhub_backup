const { SecretClient } = require("@azure/keyvault-secrets");
const { DefaultAzureCredential } = require("@azure/identity");
const NodeCache = require("node-cache");

const cache = new NodeCache({ stdTTL: process.env.KV_CACHE_EXPIRE_TIME });

class AzureKeyVault {

  constructor() {
    this.client = null;
    // initilize the clint credentials
    this.initialize();
  }


  async initialize() {
    try {
      if (!this.client) {

        if (!process.env.AZURE_KEY_VAULT_NAME) {
          throw new Error('AZURE_KEY_VAULT_NAME is not defined in the env file');
        }
    
        let keyVaultName = process.env.AZURE_KEY_VAULT_NAME;
        this.keyVaultUrl =  `https://${keyVaultName}.vault.azure.net`;

      }
      const credential = new DefaultAzureCredential();
      this.client = new SecretClient(this.keyVaultUrl, credential);

    } catch (error) {
      console.error('Initialization failed:', error);
    }
  }


  async getKeyVaultValue(key) {
    try {
      let value = cache.get(key);

      if (!value) {

        // get key from azure keyVault
        const secret = await this.client.getSecret(key);
        value = secret.value;

        // set value in cache
        cache.set(key, value);
      }

      // return key's value
      return value;

    } catch (error) {
      console.log(new Error(`${key} is not defined in the azure`));
      return {
        error: new Error(`${key} is not defined in the azure`)
      }
    }
  }

}

module.exports = AzureKeyVault;


