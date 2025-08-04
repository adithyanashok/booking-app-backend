const NOTIFICATION_TEMPLATES = {
    BOOKING_CONFIRMED: {
        title: "Booking Confirmed",
        body: "Hi {username}! Your booking has been confirmed for {service} on {date} at {time}."
    },
    BOOKING_CONFIRMED_STAFF: {
        title: "New Booking Confirmed",
        body: "Hi {username}! New booking has been confirmed for {service} on {date} at {time}."
    },
    RESCHEDULE_CONFIRMED: {
        title: "Reschedule Confirmed",
        body: "Hi {username}! Your booking has been rescheduled for {service} on {date} at {time}."
    },
    RESCHEDULE_CONFIRMED_STAFF: {
        title: "Reschedule Confirmed",
        body: "Hi {username}! New booking has been confirmed for {service} on {date} at {time}."
    },
    REMINDER_30MIN: {
        title: "Booking Reminder",
        body: "Reminder: Your {service} appointment is in 30 minutes."
    },
    BOOKING_COMPLETED: {
        title: "Thank You",
        body: "Thank you for choosing us! Your {service} booking has been completed."
    },
    BOOKING_CANCELED: {
        title: "Booking Canceled",
        body: "Your booking for {service} has been canceled."
    },
    BOOKING_CANCELED_STAFF: {
        title: "Booking Canceled",
        body: "Booking for {service} has been canceled."
    }
};

export default NOTIFICATION_TEMPLATES;