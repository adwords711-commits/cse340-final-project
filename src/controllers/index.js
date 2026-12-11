import { getAllServices } from "../models/services/services.js";
import { getStylists } from "../models/users/user.js";


// Route handlers for static pages

// Controller for the home page
const homePage = (req, res) => {
    res.render('index', { title: 'Welcome Home' });
};

// Controller for the appointment page
const appointmentPage = async (req, res, next) => {
    try {
        // Retrieves the selected serviec and hair length from the URL
        const serviceId = req.query.service;
        const length = req.query.length;

        // Retrieves stylists to display in the appointment form
        const stylists = await getStylists();

        // Retrieves services to display in the appointment form
        const services = await getAllServices();

        
        // Renders the appointment form
        res.render('appointments/form', { 
            title: 'Make an Appointment',
            stylists: stylists,
            services: services,
            errors:[],
            formData: {
                serviceId,
                length
            }
        });
    } catch (error) {
        // If an error occurs, pass it to Express
        next(error);
    }  
};

// Controller for testing error handling
const testErrorPage = (req, res, next) => {
    const err = new Error('This is a test error');
    err.status = 500;
    next(err);
};

export { homePage, appointmentPage, testErrorPage };