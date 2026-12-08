const appointmentEvents = require('../events/appointmentEvents');

/**
 * Registers the asynchronous SMS reminder listener for booked appointments.
 * Errors inside the listener are caught and logged so they never crash the server.
 */
appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | Appointment ${appointmentNo} with ${doctorName} on ${date} at ${timeSlot}`
    );

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[REMINDER] done | ${new Date().toISOString()} | SMS reminder sent for ${appointmentNo}`
    );
  } catch (err) {
    console.error(`[REMINDER] error | ${new Date().toISOString()} | ${err.message}`);
  }
});
