// Website bulletin and contact settings. Dates use Europe/London offsets.
// End dates are exclusive. Keep expired notices here for the Knowledge Hub archive.
window.HOLICON_SITE_SETTINGS = {
  whatsappNumber: '447507692698',
  officeMessage: 'Our team responds during normal office hours.',
  bulletins: [{
    id: 'festive-2026',
    type: 'general',
    title: 'Festive opening hours',
    summary: 'Our office will be closed from 18th December to 4th January inclusive.',
    details: 'We wish all our customers a Merry Christmas and a Happy New Year. Our office reopens on Tuesday 5th January 2027. You can still leave us an enquiry during the festive period, and our team will respond after we reopen.',
    publish: '2026-12-02T00:00:00+00:00',
    expires: '2027-01-05T00:00:00+00:00',
    closureStarts: '2026-12-18T00:00:00+00:00',
    closureEnds: '2027-01-05T00:00:00+00:00',
    closureMessage: 'Our office is closed for the festive period. We will respond after we reopen on 5th January.'
  }],
  // Seasonal driver overlays can be exchanged independently of the original van artwork.
  seasonalDrivers: [{id:'christmas-2026',start:'2026-12-01T00:00:00+00:00',end:'2027-01-01T00:00:00+00:00',overlay:'/assets/seasonal-driver-santa-2026.webp'}],
  snow: {start: '2026-12-01T00:00:00+00:00', end: '2027-01-01T00:00:00+00:00'}
};
