export const site = {
  /** Public address, shown when a request can't be sent from the form. */
  contactEmail: 'contact@secureperf.com',
  /**
   * Everyone who receives the requests sent from the contact form. The form itself is
   * delivered by Netlify Forms, whose email notifications are set per address in the
   * Netlify dashboard (see README); this list is used when the form falls back to the
   * visitor's mail app.
   */
  recipients: [
    'contact@secureperf.com',
    'mamadou.thiandoum@secureperf.com',
    'mody.ndiaye@secureperf.com',
    'moustaphadiouf@secureperf.com',
  ],
  /** Name of the form, as declared in index.html for Netlify Forms. */
  formName: 'contact',
}
