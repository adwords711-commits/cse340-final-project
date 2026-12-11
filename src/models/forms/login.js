import bcrypt from 'bcrypt';
import db from '../db.js';

/**
 * Find a user by email address for login verification.
 * 
 * @param {string} email - Email address to search for
 * @returns {Promise<Object|null>} User object with password hash or null if not found
 */
const findUserByEmail = async (email) => {
    
    const query = `
        SELECT 
            users.id, 
            users.first_name,
            users.last_name, 
            users.email, 
            users.password_hash, 
            users.created_at,
            roles.name AS "roleName"
        FROM final_project.users
        INNER JOIN final_project.roles ON users.role_id = roles.id
        WHERE LOWER(users.email) = LOWER($1)
        LIMIT 1
    `;
    console.log('Database email search:', email);
    console.log('Database connected to:', process.env.NODE_ENV);
    const result = await db.query(query, [email]);

    console.log('User found:', result.rows.length);
    return result.rows[0] || null;
};

/**
 * Verify a plain text password against a stored bcrypt hash.
 * 
 * @param {string} plainPassword - The password to verify
 * @param {string} hashedPassword - The stored password hash
 * @returns {Promise<boolean>} True if password matches, false otherwise
 */
const verifyPassword = async (plainPassword, hashedPassword) => {
    // TODO: Use bcrypt.compare() to verify the password
    const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
    // TODO: Return the result (true/false)
    return isMatch;
};

export { findUserByEmail, verifyPassword };