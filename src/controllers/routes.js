import { servicesPage, serviceDetailPage } from './services/services.js';
import { homePage, appointmentPage, testErrorPage } from './index.js';
import appointmentRoutes from './appointments/appointment.js'
import registrationRoutes from './forms/registration.js';
import loginRoutes from './forms/login.js';
import { processLogout, showDashboard } from './forms/login.js';
import { requireLogin } from '../middleware/auth.js';
import { Router } from 'express';
import contactRoutes from './forms/contact.js'

// Create a new router instance
const router = Router();

// Services specific styles to all services routes
router.use((req, res, next) => {
    res.addStyle('<link rel="stylesheet" href="/css/styles.css">');
    res.addStyle('<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css">');

    res.addScript('<script src="https://cdn.jsdelivr.net/npm/flatpickr"></script>');
    res.addScript('<script type="module" src="/js/main.js"></script>');
    
    next();
});

// Add login-specific styles to all login routes
router.use('/login', (req, res, next) => {
    res.addStyle('<link rel="stylesheet" href="/css/login.css">');
    next();
});

// Home and basic pages
router.get('/', homePage);
router.get('/appointment', requireLogin, appointmentPage);

// Course services routes
router.get('/services', servicesPage);
router.get('/services/:serviceSlug', serviceDetailPage);

// Route to trigger a test error
router.get('/test-error', testErrorPage);

// Appointment routes
router.use('/appointments', requireLogin, appointmentRoutes);

// Registration routes
router.use('/register', registrationRoutes);

// Login routes (form and submission)
router.use('/login', loginRoutes);
router.use('/contact', contactRoutes);

// Authentication-related routes at root level
router.get('/logout', processLogout);
router.get('/dashboard', requireLogin, showDashboard);

export default router;