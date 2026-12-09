import { body, validationResult } from 'express-validator';
import { findUserByEmail, verifyPassword } from '../../models/forms/login.js';
import { Router } from 'express';

const router = Router();

/**
 * Validation rules for login form
 */
const loginValidation = [
    body('email')
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail()
        .isLength({ max: 255 })
        .withMessage( 'Email address is too long'),

    body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 8, max: 128 })
        .withMessage('Password must be between 8 and 128 characters')
];

/**
 * Display the login form.
 */
const showLoginForm = (req, res) => {
    // TODO: Render the login form view (forms/login/form)
    res.render('forms/login/form', {
    // TODO: Pass title: 'User Login'
    title: 'User Login'
    });
};
/**
 * Process login form submission.
 */
const processLogin = async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        // TODO: Log validation errors to console
        console.log('Login validation errors:', errors.array());

        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });
        // TODO: Redirect back to /login
        return res.redirect('/login');
    }

    // TODO: Extract email and password from req.body
    const { email, password} = req.body;

    try {
        // TODO: Find user by email using findUserByEmail()
        const user = await findUserByEmail(email);
        // TODO: If not found, log "User not found" and redirect to /login
        if (!user) {
            console.log('User not found');
            req.flash('error', 'Invalid email or password');
            return res.redirect('/login');
        }
        // TODO: Verify password using verifyPassword(password, user.password)
        const isValid = await verifyPassword(password, user.password_hash);
        // TODO: If password incorrect, log "Invalid password" and redirect to /login
        if (!isValid) {
            console.log('Invalid password');
            req.flash('error', 'Invalid email or password');
            return res.redirect('/login');
        }

        // Create full name using database fields
        const fullName = `${user.first_name} ${user.last_name}`;

        // SECURITY: Remove password from user object before storing in session
        delete user.password_hash;
        
        // TODO: Store user in session: req.session.user = user
        const sessionUser = {
            id: user.id,
            name: fullName,
            email: user.email,
            roleName: user.roleName,
            created_at: user.created_at
        };
        req.session.user = sessionUser;
        console.log('Logged-in user:', req.session.user);

        req.flash('success', `Welcome back, ${fullName}!`);
        // TODO: Redirect to /dashboard
        const returnTo = req.session.returnTo || '/dashboard';
        delete req.session.returnTo

        return res.redirect(returnTo);

    } catch (error) {
        // Model functions do not catch errors, so handle them here
        // TODO: Log error to console
        console.error('Log in failed', error);

        req.flash('error', 'Unable to log in. Please try again later.');
        // TODO: Redirect to /login
        return res.redirect('/login');
    }
};

/**
 * Handle user logout.
 * 
 * NOTE: connect.sid is the default session cookie name since we did not
 * specify a custom name when creating the session in server.js.
 */
const processLogout = (req, res) => {
    // First, check if there is a session object on the request
    if (!req.session) {
        // If no session exists, there's nothing to destroy,
        // so we just redirect the user back to the home page
        return res.redirect('/');
    }

    // Call destroy() to remove this session from the store (PostgreSQL in our case)
    req.session.destroy((err) => {
        if (err) {
            // If something goes wrong while removing the session from the database:
            console.error('Error destroying session:', err);

            /**
             * Clear the session cookie from the browser anyway, so the client
             * does not keep sending an invalid session ID.
             */
            res.clearCookie('connect.sid');

            /** 
             * Normally we would respond with a 500 error since logout did not fully succeed.
             * Example: return res.status(500).send('Error logging out');
             * 
             * Since this is a practice site, we will redirect to the home page anyway.
             */
            return res.redirect('/');
        }

        // If session destruction succeeded, clear the session cookie from the browser
        res.clearCookie('connect.sid');

        // Redirect the user to the home page
        res.redirect('/');
    });
};

/**
 * Display protected dashboard (requires login).
 */
const showDashboard = (req, res) => {
    const user = req.session.user;
    const sessionData = req.session;

    // Security check! Ensure user and sessionData do not contain password_hash field
    if (user && user.password_hash) {
        console.error('Security error: password hash found in user object');
        delete user.password_hash;
    }
    if (sessionData.user && sessionData.user.password_hash) {
        console.error('Security error: password hash found in sessionData.user');
        delete sessionData.user.password_hash;
    }

    // TODO: Render the dashboard view (dashboard)
    res.render('dashboard', {
    // TODO: Pass title: 'Dashboard', user, and sessionData to template
        title: 'Dashboard',
        user,
        sessionData
    });
};

// Routes
router.get('/', showLoginForm);
router.post('/', loginValidation, processLogin);

// Export router as default, and specific functions for root-level routes
export default router;
export { processLogout, showDashboard };