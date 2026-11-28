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
    const query = `The 
        SELECT a.*
        FROM appointments a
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
        FROM appointments a
        WHERE a.stylist_id = $1
        ORDER BY a.appointment_date
    `;
    // Executes the query using the stylist ID as a parameter
    const result = await db.query(query, [stylistId]);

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
        SELECT a.*
        FROM appointments a
        WHERE a.id = $1
    `;
    // Executes the database query using the appointment ID
    const result = await db.query(query, [appointmentId]);

    // Returns the appointment if fould, otherwise returns null
    return result.rows[0] || null;
};

/**
 * Gets all appointments from the database
 * @returns {Promise<Array>} Array of appointments.
 */

// Retrieves all appointments
const getAllAppointments = async () => {
    const query = `
        SELECT a.*
        FROM appointments a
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

    const { customerId, stylistId, serviceId, appointmentDate, notes } = appointmentData;

    const query = `
        INSERT INTO appointments (customer_id, stylist_id, service_id, appointment_date, notes )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `;

    // Executes the database query using appointment data as paramenters
    const result = await db.query(query, [
        customerId,
        stylistId,
        serviceId,
        appointmentDate,
        notes
    ]);

    // Returns the newly created appointment
    return result.rows[0];
};

export { getAppointmentsByDate,
        getAppointmentsByStylist,
        getAppointmentById,
        getAllAppointments,
        createAppointment
 };