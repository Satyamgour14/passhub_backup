import BaseModel from "~/models/BaseModel";

class StaffModel extends BaseModel {
    // Constructor function for initializing dependencies
    constructor({ db }) {
        super();
        this.db = db;
    }

    // Create a new staff member in the staff table
    async insertStaffMember(staffData) {
        const { created_at, created_by, email, image_relative_path, member_user_id, name, organization_id, role, unique_record_id } = staffData;

        await this.executeProcedure('create_staff_member(?,?,?,?,?,?,?,?,?, @return_id)',
            [created_at, created_by, email, image_relative_path, member_user_id, name, organization_id, role, unique_record_id]
        );

        const queryResult = await this.db.select(this.db.raw('@return_id as return_id'));
        return queryResult[0].return_id;
    }

    // Fetch the staff list or count of staff members
    async fetchStaffList(organizationId, organizerId, search, limit, offset) {
        const result = await this.executeProcedure(`fetch_staff_list(?,?,?,?,?)`,
            [organizationId, organizerId, search, limit, offset]);
        return result[0][0];
    }

    // Fetch details of a specific staff member
    async fetchStaffMemberDetails(staffId) {
        return await this.fetchSingleResult(`get_staff_detail(?)`, [staffId]);
    }

    // Delete a staff membe
    async removeStaffMember(staffId) {
        await this.executeProcedure('delete_staff_member(?, @successFlag)', [staffId]);
        const queryResult = await this.db.select(this.db.raw('@successFlag as successFlag'));
        return queryResult[0].successFlag;
    }

    // Update the role of a staff member
    async updateStaffMemberRole(updateData) {
        const { staffId, staffRole, userType } = updateData;
        await this.executeProcedure(`change_staff_role(?,?,?,@successFlag)`, [staffId, staffRole, userType])
        const queryResult = await this.db.select(this.db.raw('@successFlag as successFlag'));
        return queryResult[0].successFlag;
    }

    // checking email existance in users, users_linked_accounts and organizer_staff_members
    async checkEmailExistence(email) {
        return await this.fetchSingleResult(`check_email_existence(?)`, [email]);
    }

    // fetch staff member cache
    async fetchStaffMemberSessions(staffId){
        return this.fetchMultipleResults(`fetch_user_session_list(?,?)`, [staffId, null]);
    }

}

module.exports = StaffModel;