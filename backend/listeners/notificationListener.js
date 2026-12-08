const parcelEvents = require('../events/parcelEvents');

const registerNotificationListener = () => {
  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
    try {
      console.log(
        `[NOTIFY] start | ${new Date().toISOString()} | Sending SMS/Email for ${trackingId} to ${customerEmail} (Destination: ${destinationCity})`
      );

      // Simulate a 2-second asynchronous SMS notification delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log(
        `[NOTIFY] done  | ${new Date().toISOString()} | Notification delivered for ${trackingId}`
      );
    } catch (error) {
      // Catch listener errors so they never crash the server
      console.error(
        `[NOTIFY] error | ${new Date().toISOString()} | Failed for ${trackingId}: ${error.message}`
      );
    }
  });
};

module.exports = registerNotificationListener;
