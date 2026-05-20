export const formBlockData = {
  contact_multisoft: {
    title: 'Contact Our Experts',
    description:
      'Tell us about your technical issue or sales inquiry and we will get back to you immediately.',
    submitLabel: 'Send Message',
    fields: [
      {
        name: 'name',
        label: 'Your Name',
        type: 'text' as const,
        required: true,
        placeholder: 'Enter your full name',
      },
      {
        name: 'phone',
        label: 'Phone Number',
        type: 'tel' as const,
        required: true,
        placeholder: '+91 00000 00000',
      },
      {
        name: 'email',
        label: 'Email Address',
        type: 'email' as const,
        required: true,
        placeholder: 'name@example.com',
      },
      {
        name: 'subject',
        label: 'Subject',
        type: 'text' as const,
        required: true,
        placeholder: 'e.g., Laptop Repair, Buying Spares',
      },
      {
        name: 'message',
        label: 'How can we help?',
        type: 'textarea' as const,
        required: true,
        placeholder: 'Describe your issue or requirement...',
      },
    ],
  },
};
