import db from '../db.js';

/**
 * Appointment model
 * Handles database queries related to salon appointments.
 */
 
 /**
  * Gets appointments for a specific date 
 * @param {string} date The appointment date
 * @returns {Promise<Array>} Array of appointments
 */

const getAppointmentsByDate = async (date) => {
    const query = ` 
        SELECT a.*
        FROM final_project.appointments a
        WHERE a.appointment_date::DATE = $1
        ORDER BY a.appointment_date
    `;
    // Executes the database query
    const result = await db.query(query, [date]);

    // Returns the appointments for the specified date
    return result.rows;
};

/**
 * Gets all appointments for a specific stylist.
 * @param {number} stylistId  - The stylist's ID
 * @returns {Promise<Array>} Array of appointments.
 */

// Retrieves  appointments for a specific stylist
const getAppointmentsByStylist = async (stylistId) => {

    const query = `
        SELECT a.*
        FROM final_project.appointments a
        WHERE a.stylist_id = $1
        ORDER BY a.appointment_date
    `;
    // Executes the query using the stylist ID as a parameter
    const result = await db.query(query, [stylistId]);

    // Returns the appointments for the specified stylist
    return result.rows;
};

/**
 * Gets all appointments for a specific customer.
 * @param {number} customerId  - The customer's ID.
 * @returns {Promise<Array>} Array of appointments.
 */

// Retrieves  appointments for a specific customer
const getAppointmentsByCustomer = async (customerId) => {

    const query = `
        SELECT a.*
        FROM final_project.appointments a
        WHERE a.customer_id = $1
        ORDER BY a.appointment_date
    `;
    // Executes the query using the customer ID as a parameter
    const result = await db.query(query, [customerId]);

    // Returns the appointments for the specified stylist
    return result.rows;
};
    
/**
 * Gets an appointment by its ID.
 * @param {number} appointmentId - The appointment ID.
 * @returns {Promise<object|null} The appointment or null if not found. 
*/

const getAppointmentById = async (appointmentId) => {
    const query = `
        SELECT 
            a.*,
            c.first_name AS customer_first_name,
            c.last_name AS customer_last_name,
            st.first_name AS stylist_first_name,
            s.name AS service_name,
            sp.price
        FROM final_project.appointments a
        JOIN final_project.users c 
            ON a.customer_id = c.id
        LEFT JOIN final_project.users st
            ON a.stylist_id = st.id
        JOIN final_project.services s 
            ON a.service_id = s.id
        JOIN final_project.service_prices sp
            ON a.service_id = sp.service_id
            AND a.hair_length = sp.hair_length
        WHERE a.id = $1
    `;
    // Executes the database query using the appointment ID
    const result = await db.query(query, [appointmentId]);

    // Returns the appointment if fould, otherwise returns null
    if (!result.rows[0]) {
        return null;
    }
    result.rows[0].price = Number(result.rows[0].price);
    return result.rows[0] || null;
};

/**
 * Gets all appointments from the database
 * @returns {Promise<Array>} Array of appointments.
 */

// Retrieves all appointments
const getAllAppointments = async () => {
    const query = `
        SELECT a.*,
        st.first_name AS stylist_first_name,
        s.name AS service_name
        FROM final_project.appointments a
        LEFT JOIN final_project.users st
            ON a.stylist_id = st.id
        JOIN final_project.services s
            ON a.service_id = s.id
        ORDER BY a.appointment_date
    `;
    // Executes the database query
    const result = await db.query(query);

    // Returns the query results
    return result.rows;
};

/**
 * Creates a new appointment in the database.
 * @param {Object} appointmentData - The appointment details.
 * @returns {Promise<object>} The newly created appointment. 
*/

const createAppointment = async (appointmentData) => {

    const { customerId, stylistId, serviceId, hairLength, appointmentDate, notes } = appointmentData;

    const query = `
        INSERT INTO final_project.appointments (customer_id, stylist_id, service_id, hair_length, appointment_date, notes )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
    `;

    // Executes the database query using appointment data as paramenters
    const result = await db.query(query, [
        customerId,
        stylistId,
        serviceId,
        hairLength,
        appointmentDate,
        notes
    ]);

    // Returns the newly created appointment
    return result.rows[0];
};

/**
 * Delete an apt by ID
 * 
 * @param {number} appointmentId The appointment ID
 * @returns {Promise<boolean>} True if deleted, false otherwise
*/

const deleteAppointment = async (appointmentId) => {
    const query = 'DELETE FROM final_project.appointments WHERE id = $1';
    const result = await db.query(query, [appointmentId]);

    return result.rowCount > 0;
};

/**
 * cancels an appointment for a customer
 * 
 * @param {number} appointmentId The appointment ID
 * @param {number} customerId The customer's ID
 * @returns {Promise<boolean>} True if canceled, false otherwise
*/

const cancelAppointment = async (appointmentId, customerId) => {
    
    const query = `
        UPDATE final_project.appointments
        SET status = 'cancelled',
            updated_at = NOW()
        WHERE id = $1
        AND customer_id = $2
        AND status != 'cancelled'
    `;

    const result = await db.query(query, [appointmentId, customerId]);

    return result.rowCount > 0;
};
export { getAppointmentsByDate,
        getAppointmentsByStylist,
        getAppointmentsByCustomer,
        getAppointmentById,
        getAllAppointments,
        createAppointment,
        deleteAppointment,
        cancelAppointment
 };