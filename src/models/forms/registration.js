import db from '../db.js';

/**
 * Checks if an email address is already registered in the database.
 * 
 * @param {string} email - The email address to check
 * @returns {Promise<boolean>} True if email exists, false otherwise
 */
const emailExists = async (email) => {
    const query = `
        SELECT EXISTS(SELECT 1 FROM final_project.users WHERE email = $1) as exists
    `;
    const result = await db.query(query, [email]);
    return result.rows[0].exists;
};

/**
 * Saves a new user to the database with a hashed password.
 * 
 * @param {Object} registrationData - The user's registration info
 * @returns {Promise<Object>} The newly created user record (without password)
 */
const saveUser = async (registrationData) => {
    const query = `
        INSERT INTO final_project.users (
            first_name,
            last_name,
            phone,
            email,
            password_hash,
            role_id,
            account_status,
            slug
        )
        VALUES (
            $1, $2, $3, $4, $5,
            (SELECT id FROM final_project.roles WHERE code = 'customer'),
            $6, $7
        )

        RETURNING id, first_name, last_name, email, created_at
    `;
    const result = await db.query(query, [
        registrationData.first_name,
        registrationData.last_name,
        registrationData.phone,
        registrationData.email,
        registrationData.password_hash,
        registrationData.account_status,
        registrationData.slug
]);
    return result.rows[0];
};

/**
 * Retrieves all registered users from the database.
 * 
 * @returns {Promise<Array>} Array of user records (without passwords)
 */
const getAllUsers = async () => {
    const query = `
        SELECT id, first_name, last_name, email, created_at
        FROM final_project.users
        ORDER BY created_at DESC
    `;
    const result = await db.query(query);
    return result.rows;
};

/**
 * Retrieve a single user by ID with role information
 */
const getUserById = async (id) => {
    const query = `
        SELECT 
            users.id,
            users.first_name,
            users.last_name,
            users.email,
            users.created_at,
            roles.name AS "roleName"
        FROM final_project.users
        INNER JOIN final_project.roles ON users.role_id = roles.id
        WHERE users.id = $1
    `;
    const result = await db.query(query, [id]);
    return result.rows[0] || null;
};

/**
 * Update a user's name and email
 *
 * @param {number} id The user's ID
 * @param {string} firstName The user's first name
 * @param {string} lastName The user's last name
 * @param {string} email The user's email address
 * @returns {Promise<Object|null>} The updates user or null if not found
 */
const updateUser = async (id, first_name, last_name, email) => {
    const query = `
        UPDATE final_project.users 
        SET first_name = $1, last_name = $2, email = $3, updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING id, first_name, last_name, email, updated_at
    `;
    const result = await db.query(query, [first_name, last_name, email, id]);
    return result.rows[0] || null;
};

/**
 * Delete a user account
 * 
 * @param {number} id The user's ID
 * @returns {Promise<boolean>} True if the user was deleted, false otherwise
*/

const deleteUser = async (id) => {
    const query = 'DELETE FROM final_project.users WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rowCount > 0;
};

export { 
    emailExists, 
    saveUser, 
    getAllUsers, 
    getUserById, 
    updateUser, 
    deleteUser 
};