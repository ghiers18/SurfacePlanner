// Final product name + contact details. Defined once here so the brand is a
// single-line swap across the app (consumed via PRODUCT_NAME / CONTACT_EMAIL).
export const PRODUCT_NAME = "SurfacePlanner";
export const CONTACT_EMAIL = "hello@surfaceplanner.app";

// Subject line for the waitlist notification email. This only takes effect if the
// EmailJS template's Subject field references {{subject}}; otherwise the dashboard's
// static subject is used.
export const WAITLIST_EMAIL_SUBJECT = "New SurfacePlanner waitlist signup [SURFACEPLANNER]";
