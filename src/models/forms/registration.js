import db from '../db.js';

/**
 * Checks if an email address is already registered in the database.
 * 
 * @param {string} email - The email address to check
 * @returns {Promise<boolean>} True if email exists, false otherwise
 */
const emailExists = async (email) => {
    const query = `
        SELECT EXISTS(SELECT 1 FROM users WHERE email = $1) as exists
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
        INSERT INTO users (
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
            (SELECT id FROM roles WHERE code = 'customer'),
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
        FROM users
        ORDER BY created_at DESC
    `;
    const result = await db.query(query);
    return result.rows;
};

export { emailExists, saveUser, getAllUsers };