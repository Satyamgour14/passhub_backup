import commonConstants from "~/constants/commonConstants"
import BaseModel from "~/models/BaseModel";

class ProfileModel extends BaseModel {

  constructor({ db }) {
    super();
    this.db = db;
  }

  // call get_organizer_profile procedure to get organizer details
  async fetchOrganizerProfile(organizerId) {
    return await this.fetchSingleResult(`get_organizer_profile(?)`, [organizerId]);
  }


  // call fetch_gallery_images procedure to get organizer gallery images and img count
  async fetchOrganizerGalleryImages(organizerId) {
    return await this.fetchMultipleResults(`fetch_gallery_images(?)`, [organizerId]);
  }


  // call fetch_customer_profile_details procedure to get customer details
  async fetchCustomerProfile(userIdValue) {
    return await this.fetchSingleResult(`fetch_customer_profile_details(?)`, [userIdValue]);
  }


  // call fetch_scanner_profile_details procedure to get scanner details
  async fetchScannerProfile(userIdValue) {
    return await this.fetchSingleResult(`fetch_scanner_profile_details(?)`, [userIdValue]);
  }


  // Check is valid customer.
  async checkIfValidCustomer(userIdValue) {
    return await this.fetchSingleResult(`is_valid_customer(?)`, [userIdValue]);
  }


  // Update customer profile.
  async updateCustomerLocationDetails(updateObj) {
    const { address, latitude, longitude, city, state, state_code, country, postal_code, updated_at, user_id } = updateObj;
    const result = await this.executeProcedure(`update_customers_location(?,?,?,?,?,?,?,?,?,?)`,
      [address, latitude, longitude, city, state, state_code, country, postal_code, updated_at, user_id]);
    return result[0].affectedRows > 0;
  }


  async isEmailAssignableToUser(userQuery) {
    const { email, userId } = userQuery
    return await this.fetchSingleResult(`is_email_exist_where_not_user_id(?,?)`, [email, userId]);
  }


  async updateOrganizerProfile(requestBody, profileImageUrl, userData, updateAt) {
    const { first_name, last_name, email, address, latitude, longitude, city, state, state_code, country, postal_code, phone_country_code, phone_dial_code, phone_number, bio, organization_name } = requestBody;
    const { user_id, organization_id } = userData;

    await this.executeProcedure(`update_organizer_profile(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, @successFlag)`,
      [first_name, last_name, email, address, latitude, longitude, city, state, state_code, country, postal_code, phone_country_code, phone_dial_code, phone_number, bio, profileImageUrl, updateAt, user_id, organization_name, organization_id]
    );
    const queryResult = await this.db.select(this.db.raw('@successFlag as successFlag'));  
    return queryResult[0].successFlag;
  }


  async fetchUserDetails(userQuery) {
    return await this.fetchSingleResult(`get_user_details(?)`, [userQuery.id]);
  }



  async fetchGalleryImageNames(query) {
    return await this.fetchMultipleResults(`get_specific_gallery_images(?,?)`, [query.imgIds, query.organizerId]);
  }


  async removeGalleryImage(imgId, organizerId) {
    const result = await this.executeProcedure(`delete_gallery_image(?,?)`, [imgId, organizerId]);
    return result[0].affectedRows > 0;
  }


  async storeOrganizerGalleryImage(saveGalleryArray) {
    const saveGalleryJSON = JSON.stringify(saveGalleryArray);
    await this.executeProcedure(`save_organizer_gallery_images(?, @return_id)`, [saveGalleryJSON]);
    const queryResult = await this.db.select(this.db.raw('@return_id as return_id'));
    return queryResult[0].return_id;
  }


  //fetch social details
  async fetchSocialUserDetails(userSocialInfo) {
    const { social_key, social_type, user_type } = userSocialInfo;
    return await this.fetchSingleResult(`fetch_social_user_data(?,?,?)`, [social_key, social_type, user_type]);
  }


  // Create social organizer users.
  async addSocialUser(insertData) {
    const { social_email, social_key, social_type, user_id } = insertData

    await this.executeProcedure(`create_social_user(?,?,?,?, @return_id)`, [social_email, social_key, social_type, user_id]);
    const queryResult = await this.db.select(this.db.raw('@return_id as return_id'));
    return queryResult[0].return_id;
  }


  // checking is email exist
  async checkEmailExists(query) {
    return await this.fetchSingleResult(`is_email_exist(?)`, [query.email]);
  }


  // Create query for delete user account.
  async markAccountAsDeleted(userIdValue, deletedAtValue) {
    await this.executeProcedure('set_account_deleted(?,?, @successFlag)', [userIdValue, deletedAtValue])
    const queryResult = await this.db.select(this.db.raw('@successFlag as successFlag'));    
    return queryResult[0].successFlag;
  }


  // call is_social_record_exist procedure to check social record existance.
  async checkSocialRecordExistence(socialRecord) {
    const { socialType, socialKey, userId } = socialRecord;
    return await this.fetchSingleResult(`is_social_record_exist(?,?,?)`, [socialType, socialKey, userId]);
  }


  // fetch customer activites count
  async fetchCustomerActivityCount(customerId) {
    const [ticketsCount, favouritesCount] = await Promise.all([
      this.fetchSingleResult(`fetch_customer_tickets_count(?)`, [customerId]),
      this.fetchMultipleResults(`fetch_customer_activities_count(?)`, [customerId]),
    ]);
    
    const eventResult =  favouritesCount.find(row => row.object_type === commonConstants.FAVOURITE.OBJECT_TYPE.EVENT);
    const organizerResult =  favouritesCount.find(row => row.object_type === commonConstants.FAVOURITE.OBJECT_TYPE.ORGANIZER);

    return {
      'ticketsCount': ticketsCount.ticket_count,
      'favouriteEventCount': eventResult ? eventResult.object_count : 0,
      'favouriteOrganizerCount': organizerResult ? organizerResult.object_count : 0
    }
  }

  async fetchLinkedSocialAccounts(userId) {
    return await this.fetchSingleResult('fetch_linked_social_accounts(?)', [userId]);
  }


  async updateCustomerProfile(updateObj, customerId){
    const {firstName, lastName, email, userImageRelativePath, updatedAt} = updateObj;
    const result = await this.executeProcedure(`update_customer_profile_details(?,?,?,?,?,?)`, [firstName, lastName, email, userImageRelativePath, updatedAt, customerId]);
    return result[0].affectedRows > 0;
  }


  async fetchOrganizerActivityCount(organizerId){
    return await this.fetchSingleResult('fetch_organizer_events_count(?)', [organizerId]);
  }
  
  
  async checkLiveEventExist(organizerId, OrganizationId, currentDate) {
    return await this.fetchSingleResult('check_live_event_exist(?,?,?)', [organizerId, OrganizationId, currentDate]);
  }


  // fetch staff member cache
  async fetchUsersSessionList(userId){
    return this.fetchMultipleResults(`fetch_user_session_list(?,?)`, [null, userId]);
}

}
module.exports = ProfileModel;