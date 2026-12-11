import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcrypt';
import { 
    emailExists, 
    saveUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
 } from '../../models/forms/registration.js';

 import { requireLogin } from '../../middleware/auth.js';

 const router = Router();

/**
 * Validation rules for user registration
 */
const registrationValidation = [
    body('first_name')
        .trim()
        .isLength({ min: 2 })
        .withMessage('First name must be at least 2 characters'),
    body('last_name')
        .trim()
        .isLength({ min: 2 })
        .withMessage('Last name must be at least 2 characters'),
    body('email')
        .trim()
        .isEmail()
        .normalizeEmail()
        .withMessage('Must be a valid email address'),
    body('emailConfirm')
        .trim()
        .custom((value, { req }) => value === req.body.email)
        .withMessage('Email addresses must match'),
    body('password')
        .isLength({ min: 8 })
        .matches(/[0-9]/)
        .withMessage('Password must contain at least one number')
        .matches(/[!@#$%^&*]/)
        .withMessage('Password must contain at least one special character'),
    body('passwordConfirm')
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Passwords must match')
];

/**
 * Validation rules for editing user accounts
 */
const editValidation = [
    body('first_name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('First name must be between 2 and 100 characters')
        .matches(/^[a-zA-Z\s'-]+$/)
        .withMessage('First name can only contain letters, spaces, hyphens, and apostrophes'),
    body('last_name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Last name must be between 2 and 100 characters')
        .matches(/^[a-zA-Z\s'-]+$/)
        .withMessage('Last name can only contain letters, spaces, hyphens, and apostrophes'),
        body('email')
        .trim()
        .isEmail()
        .normalizeEmail()
        .withMessage('Must be a valid email address')
        .isLength({ max: 255 })
        .withMessage('Email address is too long')
];

/**
 * Display the registration form page.
 */
const showRegistrationForm = (req, res) => {
    // TODO: Render the registration form view (forms/registration/form)
    res.render('forms/registration/form', {
    // TODO: Pass title: 'User Registration' in the data object
    title: 'Register'
     });
};

/**
 * Handle user registration with validation and password hashing.
 */
const processRegistration = async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        // TODO: Log validation errors to console for debugging
        console.log(errors.array());
        // TODO: Redirect back to /register
        return res.redirect('/register');
    }


    // Extract validated data from request body
    // TODO: Destructure first_name, last_name, email, password from req.body
    const { first_name, last_name, phone, email, password } = req.body;

    
        // Check if email already exists in database
        // TODO: Call emailExists(email) and store the result in a variable
    try {   
        const emailInUse = await emailExists(email);

        /* TODO: check if email exists */
        if   (emailInUse) {
            // TODO: Log message: 'Email already registered'
            console.log('Email already registered');
            // TODO: Redirect back to /register
            return res.redirect('/register');
        }
        
        // Hash the password before saving to database
        // TODO: Store the result in a variable called hashedPassword
        // TODO: Use bcrypt.hash(password, 10) to hash the password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Save user to database with hashed password
        const registrationData = {
            first_name,
            last_name,
            phone,
            email,
            password_hash: hashedPassword,
            account_status: 'active',
            slug: `${first_name}-${last_name}-${Date.now()}`
        };
        // TODO: Call saveUser(name, email, hashedPassword)
        await saveUser(registrationData);
        // TODO: Log success message to console
        console.log('registration successful');
        // TODO: Redirect to /register/list to show successful registration

        //if (req.session.returnTo) {
        //    req.flash('success', 'Registration succesful! Please log in to continue your booking.');
        //    return res.redirect('/login');
        //}

        req.flash('sucess', 'Registration succesful! Please log in.');

        return res.redirect('/login');
        // NOTE: Later when we add authentication, we'll change this to require login first
    } catch (error) {
        // TODO: Log the error to console
        console.error('Registration error:', error);
        // TODO: Redirect back to /register
        return res.redirect('/register');
    }
};


/**
 * Display all registered users.
 */
const showAllUsers = async (req, res) => {
    // Initialize users as empty array
    let users = [];

    try {
        // TODO: Call getAllUsers() and assign to users variable
        users = await getAllUsers();

    } catch (error) {
        // TODO: Log the error to console
        console.error('Error retrieving users:', error);
        // users remains empty array on error
    }

    // TODO: Render the users list view (forms/registration/list)
    res.render('forms/registration/list', {
        title: 'Registered Users',
        users,
        isLoggedIn: !!(req.session && req.session.user),
        user: req.session && req.session.user ? req.session.user : null
    });
    // TODO: Pass title: 'Registered Users' and the users variable in the data object
};

/**
 * Display the edit account form
 * Users can edit their own account, Owners can edit any account
 */
const showEditAccountForm = async (req, res) => {
    const targetUserId = parseInt(req.params.id);
    const currentUser = req.session.user;

    const targetUser = await getUserById(targetUserId);

    if (!targetUser) {
        req.flash('error', 'User not found.');
        return res.redirect('/register/list');
    }

    // Check permissions: users can edit themselves, owners can edit anyone
    const canEdit = currentUser.id === targetUserId || currentUser.roleName === 'Owner';

    if (!canEdit) {
        req.flash('error', 'You do not have permission to edit this account.');
        return res.redirect('/register/list');
    }

    res.render('forms/registration/edit', {
        title: 'Edit Account',
        user: targetUser
    });
};

/**
 * Process account edit form submission
 */
const processEditAccount = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });
        return res.redirect(`/register/${req.params.id}/edit`);
    }

    const targetUserId = parseInt(req.params.id);
    const currentUser = req.session.user;
    const { first_name, last_name, email } = req.body;

    try {
        const targetUser = await getUserById(targetUserId);

        if (!targetUser) {
            req.flash('error', 'User not found.');
            return res.redirect('/register/list');
        }

        // Check permissions
        const canEdit = currentUser.id === targetUserId || currentUser.roleName === 'Owner';

        if (!canEdit) {
            req.flash('error', 'You do not have permission to edit this account.');
            return res.redirect('/register/list');
        }

        // Check if new email already exists (and belongs to different user)
        const emailTaken = await emailExists(email);
        if (emailTaken && targetUser.email !== email) {
            req.flash('error', 'An account with this email already exists.');
            return res.redirect(`/register/${targetUserId}/edit`);
        }

        // Update the user
        await updateUser(targetUserId, first_name, last_name, email);

        // If user edited their own account, update session
        if (currentUser.id === targetUserId) {
            req.session.user.name = `${first_name} ${last_name}`;
            req.session.user.email = email;
        }

        req.flash('success', 'Account updated successfully.');
        res.redirect('/register/list');
    } catch (error) {
        console.error('Error updating account:', error);
        req.flash('error', 'An error occurred while updating the account.');
        res.redirect(`/register/${targetUserId}/edit`);
    }
};

/**
 * Process account deletion
 * Only owners can delete accounts, and they cannot delete themselves
 */
const processDeleteAccount = async (req, res) => {
    const targetUserId = parseInt(req.params.id);
    const currentUser = req.session.user;

    // Only owners can delete accounts
    if (currentUser.roleName !== 'Owner') {
        req.flash('error', 'You do not have permission to delete accounts.');
        return res.redirect('/register/list');
    }

    // Prevent admins from deleting their own account
    if (currentUser.id === targetUserId) {
        req.flash('error', 'You cannot delete your own account.');
        return res.redirect('/register/list');
    }

    try {
        const deleted = await deleteUser(targetUserId);

        if (deleted) {
            req.flash('success', 'User account deleted successfully.');
        } else {
            req.flash('error', 'User not found or already deleted.');
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        req.flash('error', 'An error occurred while deleting the account.');
    }

    res.redirect('/register/list');
};

/**
 * GET /register - Display the registration form
 */
router.get('/', showRegistrationForm);

/**
 * POST /register - Handle registration form submission with validation
 */
router.post('/', registrationValidation, processRegistration);

/**
 * GET /register/list - Display all registered users
 */
router.get('/list', showAllUsers);

/**
 * GET /register/:id/edit - Display edit account form
 */
router.get('/:id/edit', requireLogin, showEditAccountForm);

/**
 * POST /register/:id/edit - Process account edit
 */
router.post('/:id/edit', requireLogin, editValidation, processEditAccount);

/**
 * POST /register/:id/delete - Delete user account
 */
router.post('/:id/delete', requireLogin, processDeleteAccount);

export default router;