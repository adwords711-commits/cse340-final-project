import db from '../db.js';

/**
 * User model
 * Handles database queries related to users.
 */

/**
 * Gets all users with the stylist role.
 * @returns {Promise<Array>} Array of stylists
 */

// Retrieves all users who have the stylist role
const getStylists = async () => {
    const query = `
        SELECT u.id, u.first_name, u.last_name
        FROM final_project.users u
        JOIN final_project.roles r ON u.role_id = r.id
        WHERE r.code = $1
        ORDER BY u.first_name
    `;

    // Executes the dtabase query using the role as a parameter
    const result = await db.query(query, ['stylist']);

    // Returns the query results
    return result.rows;
};

export { getStylists };