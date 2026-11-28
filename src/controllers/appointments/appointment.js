import { 
        getAppointmentById,
        getAllAppointments,
        createAppointment
        } from '../../models/appointments/appointment.js';

const appointmentsPage = (req, res) => {
    const appointments = [
        {
            id: 1,
            appointment_date: 'November 28, 2026',
            stylist_name: 'Test Stylist',
            service_name: 'Haircut',
            status: 'Pending'
        },
        {
            id: 2,
            appointment_date: 'November 30, 2026',
            stylist_name: 'Another Stylist',
            service_name: 'Hair Coloring',
            status: 'Confirmed'
        }
    ];

    res.render('appointments/list', {
        title: 'Appointments',
        appointments: appointments
    });
};        
// Route handler for the appointments listing page
//const appointmentsPage = async (req, res) => {
//    const appointments = await getAllAppointments();
//
//    res.render('appointments/list', {
//        title: 'Appointments',
//        appointments: appointments
//    });
//};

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


export { appointmentsPage, appointmentDetailPage, processAppointment };