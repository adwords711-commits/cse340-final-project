import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { getStylists } from '../../models/users/user.js';
import { 
        getAppointmentById,
        getAllAppointments,
        getAppointmentsByStylist,
        getAppointmentsByCustomer,
        createAppointment,
        deleteAppointment,
        cancelAppointment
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
        // Initializing apts as an empty array
        let appointments = [];
        
        // Getting the logged in user IDs and role name from the session in processLoggin
        const userId = req.session.user.id;
        const roleName = req.session.user.roleName;

        // Retrieve appts based on the user role using if statements
        if (roleName === 'Owner') {
            // Owner view all appointments
            appointments = await getAllAppointments();
        }
        else if (roleName === 'Stylist') {
            appointments = await getAppointmentsByStylist(userId);
        }
        else if (roleName == 'Customer') {
            appointments = await getAppointmentsByCustomer(userId);
        }

        // Retrieves stylists to display on the appointments page
        const stylists = await getStylists();

        // Determines that the user can delete appointments
        const canDelete = roleName === 'Owner' || roleName === 'Stylist';
        const canCancel = roleName === 'Customer';

        // Render the appointments listing page
        res.render('appointments/list', {
            title: 'Appointments',
            appointments: appointments,
            stylists: stylists,
            canDelete: canDelete,
            canCancel: canCancel,
            roleName: roleName
        });
    } catch (error) {
        // If an error occurs, pass it to Express
        next(error);
    }
};


// Route handler for individual appointment detail pages
const appointmentDetailPage = async (req, res, next) => {
    const appointmentId = req.params.appointmentId;
    console.log('Logged-in role:', req.session.user.roleName);
    console.log('Appoinemtn ID requested:', appointmentId);

    const appointment = await getAppointmentById(appointmentId);

    // If appointment doesn't exist, create 404 error
    if (!appointment) {
        const err = new Error(`Appointment ${appointmentId} not found`);
        err.status = 404;
        return next(err);
    }

    // Check if loogged-in user has permission to view the appointment
    const user = req.session.user;

    const canView =
        user.roleName === 'Owner' ||
        (user.roleName === 'Sylist' && appointment.stylist_id === user.id) ||
        (user.roleName === 'Customer' && appointment.customer_id === user.id);
        
    if (!canView) {
        req.flash('error', 'You do not have permission to view this appointment.');
        return res.redirect('/appointments');
    }

    res.render('appointments/detail', {
        title: 'Appointment Details',
        appointment: appointment
    });
};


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
    const { stylistId, serviceId, length, appointmentDate, notes } = req.body;

    // Organizes appointment data for the model
    const appointmentData = {
        customerId,
        stylistId,
        serviceId,
        hairLength: length,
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

/**
 * Process appointment deletion
 * Only owners can delete any appointments. Stylists can only delete their assigned appointments
 */
const processDeleteAppointment = async (req, res) => {
    const appointmentId = parseInt(req.params.appointmentId);
    const currentUser = req.session.user;

    try {
        // Retrieve the appointment
        const appointment = await getAppointmentById(appointmentId);

        if (!appointment) {
            req.flash('error', 'Appointment not found');
            return res.redirect('/appointments');
        }

        // Only owners and stylists can delete appointments
        if (currentUser.roleName !== 'Owner' &&
            !(currentUser.roleName === 'Stylist' &&
                appointment.stylist_id === currentUser.id)) {

            req.flash('error', 'You do not have permission to delete this appointment.');
            return res.redirect('/appointments');
        }

        const deleted = await deleteAppointment(appointmentId);


        if (deleted) {
            req.flash('success', 'Appointment deleted successfully.');
        } else {
            req.flash('error', 'Appointment not found or already deleted.');
        }
    } catch (error) {
        console.error('Error deleting appointment:', error);
        req.flash('error', 'An error occurred while deleting the appointment.');
    }

    res.redirect('/appointments');
};
/**
 * Process appointment cancelation
 * Customers can only cancel their own appointments.
 */
const processCancelAppointment = async (req, res) => {
    const appointmentId = parseInt(req.params.appointmentId);
    const customerId = req.session.user.id;

    try {
        // Retrieve the appointment
        const cancelled = await cancelAppointment(appointmentId, customerId);

        if (cancelled) {
            req.flash('success', 'Appointment cancelled successfully.');
        } else {
            req.flash('error', 'Appointment not found or cannot be cancelled.');
        }


    }catch (error) {
        console.error('Error cancelling appointment:', error);
        req.flash('error', 'An error occurred while cancelling the appointment.');
    }

    res.redirect('/appointments');
};

// Appointment routes
router.get('/', appointmentsPage);
router.get('/:appointmentId', appointmentDetailPage);

router.post('/', appointmentValidation, processAppointment);
router.post('/:appointmentId/delete', processDeleteAppointment);
router.post('/:appointmentId/cancel', processCancelAppointment);



export default router;



export { 
    appointmentsPage, 
    appointmentDetailPage, 
    processAppointment,
    processDeleteAppointment,
    processCancelAppointment
};