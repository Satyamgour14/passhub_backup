require('dotenv').config();
import commonConstants from '~/constants/commonConstants';

const validateCronRoutes = async (req, res, next) => {
    
    const container = require('~/dependency'),
        azureKeyVault = container.resolve("AzureKeyVault"),
        commonHelpers = container.resolve("commonHelpers");


    // get cron key from azure KeyVault
    const cronSecretKey = await azureKeyVault.getKeyVaultValue(commonConstants.CRON_SECRET_KEY);
    
    if (cronSecretKey !== req.query.cronSecretKey ) {
        const responseObj = {
            "code": commonHelpers.getResponseCode('INVALID_CRON_SECRET_KEY')
        };
        return res.status(400).json(responseObj);
    }
    next();
};



module.exports = validateCronRoutes;