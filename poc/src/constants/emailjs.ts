// EmailJS config for the waitlist notification email. These are publishable
// client-side keys (safe to ship in the bundle), sourced from VITE_EMAILJS_*
// (see .env.development / .env.production). Reused from the code/website
// Contact service. Sending happens in WaitlistForm.handleSubmit.
export const EMAILJS_CONFIG = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
} as const;
