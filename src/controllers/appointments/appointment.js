import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { getStylists } from '../../models/users/user.js';
import { 
        getAppointmentById,
        getAllAppointments,
        createAppointment
        } from '../../models/appointments/appointment.js';

const router = Router();

const appointmentValidation = [
    body('serviceId')
        .isInt({min: 1})
        .withMessage('Please select a valid service'),

    body('length')
        .trim()
        .notEmpty()
        .withMessage('Please select your hair length'),
    
    body('appointmentDate')
        .notEmpty()
        .withMessage('Please select an appointment date and time'),
    
    body('notes')
        .optional()
        .trim()
];


// Route handler for the appointments listing page
const appointmentsPage = async (req, res, next) => {

    try {
        // Attempt to execute this code
        const appointments = await getAllAppointments();
        const stylists = await getStylists();

        res.render('appointments/list', {
            title: 'Appointments',
            appointments: appointments,
            stylists: stylists
        });
    } catch (error) {
        // If an error occurs, pass it to Express
        next(error);
    }
};

const appointmentDetailPage = (req, res) => {
    res.render('appointments/detail', {
        title: 'Appointment Details',
        appointment: {
            id: 1,
            appointment_date: 'November 28, 2026',
            customer_name: 'Test Customer',
            stylist_name: 'Test Stylist',
            service_name: 'Haircut',
            price: 95.00,
            status: 'Pending',
            notes: 'Test appointment notes.'
        }
    });
};
// Route handler for individual appointment detail pages
//const appointmentDetailPage = async (req, res, next) => {
  //  const appointmentId = req.params.appointmentId;
    //const appointment = await getAppointmentById(appointmentId);

    // If appointment doesn't exist, create 404 error
    //if (!appointment) {
        //const err = new Error(`Appointment ${appointmentId} not found`);
        //err.status = 404;
        //return next(err);
    //}

    //res.render('appointments/detail', {
      //  title: 'Appointment Details',
       // appointment: appointment
    //});
//};


// Route handler to process a new appointment
const processAppointment = async (req, res, next) => {
    // Checks for validation errors in the bumitted form
    const errors = validationResult(req);

    if (!errors.isEmpty()) {    
        // Retrieves stylists to display in the appointment form
        const stylists = await getStylists();

        // Renders the apt form with validation errors and submitted data
        return res.render('appointments/form', {
            title: 'Make an Appointment',
            errors: errors.array(),
            FormData: req.body,
            stylists: stylists
        });
    }

    // Gets the customer ID from the session
    const customerId = req.session.user.id;

    // Extracts appointment data from the submitted form
    const { stylistId, serviceId, appointmentDate, notes } = req.body;

    // Organizes appointment data for the model
    const appointmentData = {
        customerId,
        stylistId,
        serviceId,
        appointmentDate,
        notes
    };
    
    try {
        // Creates a new appointment in the database
        const appointment = await createAppointment(appointmentData);

        // Redirects to the appointment detail page
        res.redirect(`/appointments/${appointment.id}`);
    } catch (error) {
        // Passes the error to the error handling middleware
        next(error);
    }

};

// Appointment routes
router.get('/', appointmentsPage);
router.get('/:appointmentId', appointmentDetailPage);

router.post('/', appointmentValidation, processAppointment);



export default router;



export { appointmentsPage, appointmentDetailPage, processAppointment };