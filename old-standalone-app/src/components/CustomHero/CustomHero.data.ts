export const customHeroData = {
  split_about: {
    variant: 'split' as const,
    title: 'Transforming Enterprise Intelligence',
    richText:
      '<p>At Multisoft, we don’t just build software. We build the future of how businesses process information, make decisions, and scale.</p>',
    media: {
      type: 'image' as const,
      url: 'https://images.unsplash.com/photo-1581291518655-9503cc27a39c?q=80&w=2070&auto=format&fit=crop',
    },
    features: [
      { icon: '🚀', text: 'Rapid Deployment' },
      { icon: '🔒', text: 'Enterprise Security' },
      { icon: '📊', text: 'Real-time Analytics' },
      { icon: '☁️', text: 'Cloud Native' },
    ],
    actions: [
      { label: 'Our Mission', href: '/static/multisofts/about' },
      { label: 'Get in Touch', href: '/static/multisofts/contact', variant: 'secondary' as const },
    ],
  },
  minimal_careers: {
    variant: 'minimal' as const,
    title: 'Join the Vanguard of Technology',
    richText:
      '<p>We are looking for builders, thinkers, and explorers to join our global team in engineering the next generation of software solutions.</p>',
    actions: [{ label: 'View Openings', href: '/static/multisofts/contact' }],
  },
  gradient_intro: {
    variant: 'gradient' as const,
    title: 'Precision Infrastructure',
    richText: '<p>Experience the peak of reliability with our hyper-scaled cloud clusters.</p>',
    actions: [{ label: 'Explore the Cluster', href: '/static/multisofts/solutions' }],
  },
};
