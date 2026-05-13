import BaseModel from "~/models/BaseModel";

class notificationModel extends BaseModel {

  constructor({ db }) {
    super();
    this.db = db;
  }

async fetchNotificationReadStatus(userId) {
    return await this.fetchSingleResult(`fetchNotificationReadStatus(?)`, [userId]);
}

async updateNotificationReadStatus(insertJsonData, userId) {
    const result = await this.executeProcedure(`updateNotificationReadStatus(?,?)`, [insertJsonData, userId]);
    return result[0].affectedRows ? true : false;
  }

}
module.exports = notificationModel;