/* MK Math settings. This is the only file to edit for dates, prices and sign-ups. */
window.MKM = {

  /* 1. SESSIONS
     They run at MK Chess's hosted evenings, at the same place and time. If MK Chess cancels or moves one, change it here too.

     rule: every week        { type: 'weekly', weekday: 6, from: '2027-01-09' }      0 = Sunday ... 6 = Saturday
           nth of the month  { type: 'nthWeekday', n: 1, weekday: 3 }                first Wednesday
           last of the month { type: 'lastWeekday', weekday: 5 }                     last Friday
           set dates         { type: 'dates', dates: ['2027-01-09', '2027-01-16'] }
     under16: MK Chess's own rule for that venue. Never loosen one here first. */
  sessions: {
    bletchley: {
      title: 'GCSE maths paper', place: 'Bletchley', venue: 'South Central Institute of Technology', address: 'Selwyn Grove, Bletchley, MK3 6DR',
      start: '18:00', end: '19:30', rule: { type: 'nthWeekday', n: 1, weekday: 3, from: '2027-01-06', to: '2027-06-13' },
      how: '1 minute from Bletchley station. Free parking.', under16: 'Under 16? A parent or guardian stays with you.'
    },
    badminton: {
      title: 'GCSE maths paper', place: 'National Badminton Centre', venue: 'Courtside Lounge, upstairs', address: 'Bradwell Road, Loughton Lodge, MK8 9LA',
      start: '18:00', end: '19:30', rule: { type: 'nthWeekday', n: 2, weekday: 4, from: '2027-01-06', to: '2027-06-13' },
      how: 'Free parking.', under16: 'Under 16? A parent or guardian stays with you.'
    },
    unity: {
      title: 'GCSE maths paper', place: 'Unity Place', venue: 'Urban Food Market', address: '200 Grafton Gate, MK9 1UP',
      start: '18:00', end: '19:30', rule: { type: 'lastWeekday', weekday: 5, from: '2027-01-06', to: '2027-06-13' },
      how: 'Next to Milton Keynes Central. Free parking nearby.', under16: 'Under 16? A parent or guardian can sign you in and leave.'
    }
  },

  /* One-off cancellations: 'date|session': 'reason shown to visitors' */
  cancelled: {
    // '2027-02-20|saturday': 'Half term'
  },

  /* 2. PRICES
     freeTo: sessions up to and including this date are free, and it says so everywhere.
     bookTo: the last date people can book. Later dates show, with "Booking opens soon". Move it on once people can pay. */
  prices: { session: '£10' },
  freeTo: '2027-01-31',
  bookTo: '2027-01-31',

  /* 3. BOOKINGS
     'formsubmit' sends each booking to the address below through FormSubmit (formsubmit.co), as MK Beta does. It is free and has
     no account. The first booking makes FormSubmit email that address an "Activate Form" link, and holds bookings until it is clicked.
     Blank = the form writes an email for the person to send. Any other form service's address also works. */
  signupUrl: 'formsubmit',

  /* Contact address, scrambled the same way as on mkchess.co.uk so spam bots can't read it. */
  mail: '6456505557545457240611070f0d0a030c05094a05074a110f'
};
