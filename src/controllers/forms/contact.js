import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { createContactMessage } from '../../models/forms/contact';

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
            // Check for spam pattersn (excessive repetition)
            const words = value.split(/\s+/);
            const uniqueWords = new Set(words);

            if (words.length > 20 && uniqueWords.size / words.length <0.3) {
                throw new Error('Message appears to be spam');

            }

            return true;
        
];


