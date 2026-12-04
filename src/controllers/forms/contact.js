import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { createContactMessage } from '../../models/forms/contact.js';

const router = Router();

const contactValidation = [
    body('subject')
        .trim()
        .isLength({min: 2, max: 255})
        .withMessage('Subject must be between 2 and 255 characters')
        .matches(/^[a-zA-Z0-9\s\-.,!?]+$/)
        .withMessage('Subject contains invalid characters'),

    body('message')
        .trim()
        .isLength({min: 10, max: 2000})
        .withMessage('Message must be between 10 and 2000 characters')
        .custom((value) => {
            // Check for spam patterns (excessive repetition)
            const words = value.split(/\s+/);
            const uniqueWords = new Set(words);

            if (words.length > 20 && uniqueWords.size / words.length < 0.3) {
                throw new Error('Message appears to be spam');

            }

            return true;
        })
        
];

/**
 * Handle contact form submission with validation.
 * If validation passes, save to database and redirect.
 * If validation fails, log errors and redirect back to form.
 */
const handleContactSubmission = async (req, res) => {
    console.log('Contact form submission received:', req.body);
    // Check for validation errors
    const errors = validationResult(req);

    // Inside your validation error check
    if (!errors.isEmpty()) {
        // Store each validation error as a separate flash message
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });
        return res.redirect('/');
    }

    // Extract validated data
    const { name, email, subject, message } = req.body;

    try {
        // Save to database
        await createContactMessage({
            userId: req.session.user?.id || null,
            name,
            email,
            subject,
            message
        });
            
        // After successfully saving to the database
        req.flash('success', 'Thank you for contacting us! We will respond soon.');
        res.redirect('/');
    } catch (error) {
        console.error('Error saving contact message:', error);
        req.flash('error', 'Unable to submit your message. Please try again later.');
        res.redirect('/');
    }
};

router.post('/', contactValidation, handleContactSubmission);

export default router;


