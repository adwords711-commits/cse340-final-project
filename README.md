# cse340-final-project
Final Project
HAIR SALON
JHOVANNAS is a full service hair salon. The application has a home page, services page, and appointments for existing and new clients. The app has a contact form, a menu of services and book appointments form. Users register and login to manage their accounts under three user permissions. The custoemr is authorized to view their appointmsnts and cancel, stylists can view appointments assinged to them and delete these appoitments if needed. Finally owners can view all users and appointments, and delete users if needed.

TECHNOLOGY USED 
Node.js, Express.js backend, PostgreSQL, and EJS template engine

# DATABASE SCHEMA
![Final Project Schema](public/images/Final_Project_Schema.png)


USER ROLES 
OWNER    :  Can view and delete users. Owner can view and delete appointments
STYLIST  :  Can view and delete appointments but can not see apt details
CUSTOMER :  Can view and cancel their own appointments


TEST ACCOUNTS

ROLE
OWNER   : jhovana@me.com        | Password: Jhovana@711
STYLIST : hanahwells@aol.com    | Password: Hanah@711
CUSTOMER: jorge@me.com.         | Password: Jorge@711

KNOWN LIMITATIONS
- Customer can only view and cancel appoitments. Send a review is in developing stage
- Stylist can not cancel reeschedule appointment only can delete
- Owner can not cancel or reschedule appointment, only can delete


