type LeadDetails = Record<string, string>;

/**
 * Tells GA4 that an enquiry was sent, as its standard `generate_lead` event.
 * Only pass the kind of enquiry, never what the visitor typed about themselves.
 */
export function trackLead(details: LeadDetails) {
  const { gtag } = window as Window & {
    gtag?: (command: "event", name: string, params: LeadDetails) => void;
  };
  // Missing when a visitor blocks analytics. The enquiry itself has been sent.
  gtag?.("event", "generate_lead", details);
}
