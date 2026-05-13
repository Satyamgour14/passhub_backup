const moment = require( "moment-timezone" );

/**
 * Static DateTimeUtil class.
 */
class DateTimeUtil {
    /**
     * Helper method to convert current timestamp to postgres timstamp.
     *
     * @returns {Object} The resultant snake_case object.
     */
    getCurrentDateTime() {
        const currentTime = new Date(),
            format = "YYYY-MM-DD HH:mm:ss";

        return moment( currentTime, format )
            .utc()
            .format( format );
    }

    getCurrentDate() {
        const currentTime = new Date(),
            format = "YYYY-MM-DD";

        return moment( currentTime, format )
            .utc()
            .format( format );
    }

    /**
     * Helper method to add minuts in current timestamp.
     *
     * @param {Object} minutesData
     * @returns {Object} The resultant snake_case object.
     */
    getCurrentWithAddMinutes( minutesData ) {
        const currentTime = new Date(),
            format = "YYYY-MM-DD HH:mm:ss";

        return moment( currentTime, format )
            .add( minutesData, "minutes" )
            .utc()
            .format( format );
    }

    /**
     * Helper method to add minuts in current timestamp.
     *
     * @param {Object} addNumberOfMonths
     * @returns {Object} The resultant snake_case object.
     */
    getCurrentWithAddMonths( addNumberOfMonths ) {
        const currentTime = new Date(),
            format = "YYYY-MM-DD HH:mm:ss";

        return moment( currentTime, format )
            .add( addNumberOfMonths, "months" )
            .utc()
            .format( format );
    }

    /**
     * Helper method to return current timestamp for cron.
     *
     * @returns {Object}
     */
    getCurrentTimeObjForCron() {
        const currentTime = new Date(),
            format = "YYYY-MM-DD HH:mm:ss A";

        return moment( currentTime, format )
            .utc()
            .format( format );
    }

    /**
     * Helper method to get current year.
     *
     * @returns {Object} 
     */
    getCurrentYear() {
        const year = new Date(),
            format = "YYYY";

        return moment( year, format )
            .utc()
            .format( format );
    }

    /**
     * Get a formatted date.
     *
     * @param  {String}  inputDate
     * @param  {String}  format
     * @returns {String}
     */
    changeFormat( inputDate, format ) {
        return moment( inputDate ).format( format );
    }


    changeTimeFormat(inputTime, format) {

        // Regular expression to validate HH:mm:ss format
        const timeRegex = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;

        if (!timeRegex.test(inputTime)) {
            throw new Error("Invalid time format. Expected HH:mm:ss.");
        }

        // Use moment.js to parse the input time and validate it
        const validTime = moment(inputTime, "HH:mm:ss", true);

        return validTime.format(format);
    }

    /**
     * Helper method to get next year.
     *
     * @returns {Object} 
     */
    getNextYear() {
        const nextYear = new Date(),
            format = "YYYY";

        return moment( nextYear, format )
            .add( 1, "y" )
            .utc()
            .format( format );
    }

    /**
     * Helper method to get time difference in minutes
     * @param {*} referenceDate //formate: YYYY-MM-DD hh:mm:ss
     * @returns 
     */
    getDifferenceInMinutes(referenceDate) {

        // Validate the input date format
        const isValidDate = moment(referenceDate, 'YYYY-MM-DD hh:mm:ss', true).isValid();
        if (!isValidDate) {
            return false;
        }

        const currentTime = moment();
        const referenceMoment = moment(referenceDate);
        
        // Calculate the difference in minutes
        const timeDifferenceInMinutes = currentTime.diff(referenceMoment, 'minutes');
    
        return timeDifferenceInMinutes;
    }
}

/**
 * @module
 * @type {DateTimeUtil}
 */
module.exports = DateTimeUtil;
