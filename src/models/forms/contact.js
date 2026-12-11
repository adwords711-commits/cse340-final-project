import db from '../db.js';

/**
 * Contact model
 * Handles database queries related to contact messages.
 */
 
 /**
  * Creates a new contact message in the database
 * @param {Object} contactData The contact message details
 * @returns {Promise<Object>} The newly created contact message
 */

const createContactMessage = async (contactData) => {

    const { userId, name, email, subject, message } = contactData;

    const query = ` 
        INSERT INTO final_project.contact_messages (user_id, name, email, subject, message)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `;

    // Executes the database query using contact data as parameters
    const result = await db.query(query, [
        userId,
        name,
        email,
        subject,
        message
    ]);

    // Returns the newly created contact message
    return result.rows[0];
};

export { createContactMessage };