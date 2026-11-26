/*
 * TEXT — every piece of wording on screen. Change the TERMS to rename things everywhere at once
 * (e.g. ticket → request, department → team); change a single line below to reword one place.
 * Components never contain their own wording.
 */

const TERMS = {
  ticket: 'ticket',
  tickets: 'tickets',
  Ticket: 'Ticket',
  Tickets: 'Tickets',
  /** The staff word for who handles a ticket, and the customer word on the public form. */
  Department: 'Department',
  Topic: 'Topic',
  /** What the business calls its customers. */
  customer: 'customer',
  Customer: 'Customer',
  /** The public pages' word for a ticket. */
  request: 'request',
  Request: 'Request',
};

const t = TERMS;

export const TEXT = {
  time: {
    justNow: 'just now',
    /** unit is one of year, month, week, day, hour, minute. */
    ago: (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'} ago`,
  },

  nav: {
    dashboard: 'Dashboard',
    tickets: t.Tickets,
    newTicket: `New ${t.Ticket}`,
    settings: 'Settings',
    customerPortal: `${t.Customer} portal`,
    collapse: 'Collapse menu',
    expand: 'Expand menu',
  },

  dashboard: {
    title: 'Dashboard',
    range: (days: number) => (days ? `Last ${days} days` : 'All time'),
    total: `Total ${t.Tickets}`,
    open: `Open ${t.Tickets}`,
    pending: 'Pending',
    resolutionRate: 'Resolution Rate (%)',
    recentActivity: 'Recent Activity',
    noReplies: 'No replies yet.',
    replied: (author: string, subject: string) => `${author} replied on “${subject}”`,
    unknownTicket: `a ${t.ticket}`,
    pendingTickets: `Pending ${t.Tickets}`,
    noPending: `No pending ${t.tickets}.`,
  },

  queue: {
    title: t.Tickets,
    newTicket: `New ${t.Ticket}`,
    all: 'All',
    count: (n: number) => `${n} ${t.tickets}`,
    loading: 'Loading…',
    search: `Search ${t.tickets}…`,
    noMatches: `No ${t.tickets} match your search.`,
    empty: `No ${t.tickets} here yet.`,
    replies: (n: number) => `${n} ${n === 1 ? 'reply' : 'replies'}`,
  },

  newTicket: {
    title: `Create New ${t.Ticket}`,
    cardTitle: `${t.Ticket} Details`,
    submit: `Submit ${t.Ticket}`,
    saving: 'Submitting…',
  },

  /** The ticket form, for staff (New Ticket) and for customers (Submit a request). */
  form: {
    staff: {
      name: `${t.Customer} name`,
      email: `${t.Customer} email`,
      subject: 'Subject',
      subjectHint: 'Brief description of the issue',
      department: t.Department,
      priority: 'Priority',
      description: 'Description',
      descriptionHint: 'Detailed description of the issue…',
    },
    public: {
      name: 'Your name',
      email: 'Email',
      subject: 'Subject',
      subjectHint: '',
      department: t.Topic,
      priority: 'Priority',
      description: 'Details',
      descriptionHint: 'What happened, and what do you need from us?',
    },
    emailHint: 'name@example.com',
    emptyChoice: '—',
  },

  ticket: {
    back: `All ${t.tickets}`,
    number: (n: string) => `${t.Ticket} #${n}`,
    createdOn: (date: string) => `Created on ${date}`,
    statusPrefix: 'Status',
    priorityPrefix: 'Priority',
    delete: 'Delete',
    confirmDelete: `Delete this ${t.ticket} and its conversation?`,
    staffTag: 'Staff',
    replyHint: 'Type your reply...',
    sendReply: 'Send Reply',
    sending: 'Sending…',
    notFound: `${t.Ticket} not found.`,
    backToList: `Back to ${t.tickets}`,
    loading: 'Loading…',
    anonymousCustomer: t.Customer,
  },

  settings: {
    title: 'Settings',
    fieldsTitle: `${t.Ticket} fields`,
    fieldsIntro: `Add your own fields, like an order number or a product. They appear when creating a ${t.ticket} and on every ${t.ticket} page.`,
    noFields: 'No custom fields yet.',
    moveUp: 'Move up',
    moveDown: 'Move down',
    edit: 'Edit',
    delete: 'Delete',
    confirmDelete: (label: string) =>
      `Delete the field “${label}”? Values already entered on ${t.tickets} are no longer shown.`,
    addTitle: 'Add a field',
    editTitle: 'Edit field',
    fieldName: 'Field name',
    fieldNameHint: 'e.g. Order number',
    type: 'Type',
    choices: 'Choices (separated by commas)',
    choicesHint: 'e.g. Website, Mobile app, Billing portal',
    add: 'Add field',
    save: 'Save field',
    cancel: 'Cancel',
    needName: 'Give the field a name.',
    needChoices: 'Add at least one choice, separated by commas.',
    types: { text: 'Text', number: 'Number', date: 'Date', select: 'Dropdown' },
  },

  portal: {
    submitTab: `Submit a ${t.request}`,
    checkTab: `Check a ${t.request}`,
    staffArea: 'Staff area',
    contact: (email: string) => `Questions? Email us at ${email}`,
    submit: {
      title: 'How can we help?',
      intro: 'Tell us what you need and our team will get back to you.',
      cardTitle: `Your ${t.request}`,
      send: `Send ${t.request}`,
      sending: 'Sending…',
      doneTitle: `Thanks, we have your ${t.request}`,
      doneBefore: `Your ${t.request} number is `,
      doneAfter: ' Keep it to check on progress and reply to our team.',
      checkThis: `Check this ${t.request}`,
      another: 'Submit another',
    },
    check: {
      title: `Check a ${t.request}`,
      intro: `Enter your ${t.request} number and the email you used.`,
      number: `${t.Request} number`,
      numberHint: 'e.g. 3F9A1C',
      email: 'Email',
      find: 'Find',
      notFound: `No ${t.request} matches that number and email.`,
      opened: (n: string, date: string) => `#${n} · opened ${date}`,
      noReplies: 'No replies yet. Our team will answer here.',
      teamTag: 'Support team',
      replyHint: 'Write a reply to our team...',
      sendReply: 'Send reply',
      sending: 'Sending…',
      anonymous: t.Customer,
    },
  },
};
