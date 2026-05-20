import type { Testimonial, TestimonialsProps } from './Testimonials';

export const googleReviews: Testimonial[] = [
  {
    id: 'Ci9DQUlRQUNvZENodHljRjlvT20xdlJ5MXBia2g2YWpSVlIyWkNlVE5TUzI5dVMwRRAB',
    name: 'naveen m',
    content:
      'I had a very good experience with Multisoft Solutions. They specialize in renewed and used laptops, including brands like Lenovo, Dell, and Apple MacBooks, and the overall quality of the products is impressive.\nThe laptops are well-checked, properly cleaned, and in good working condition. The staff is honest, knowledgeable, and takes time to explain the specifications, condition, and best options based on customer requirements and budget.\nPricing is reasonable compared to the market, and they also guide well for after-sales support. I would highly recommend Multisoft Solutions to anyone looking for reliable refurbished laptops in Bangalore. 👍',
    rating: 5,
    avatarUrl:
      'https://lh3.googleusercontent.com/a-/ALV-UjVMk70tDmra-9Mr0zYGfyu0jWEG5hoSqe0_8h7g3btpwSqQi2n_=s120-c-rp-mo-br100',
    role: 'Local Guide',
    date: '2026-01-14',
  },
  {
    id: 'Ci9DQUlRQUNvZENodHljRjlvT21oMkxUQm9OMHg1UkU1VlRtSkJVbDlSV0cxV1oxRRAB',
    name: 'Sunethra Hegade',
    content:
      'Excellent laptop repair service - quick diagnosis, fair pricing, very professional and honest service. They explained the issue clearly and fixed my laptop on time.',
    rating: 5,
    avatarUrl:
      'https://lh3.googleusercontent.com/a/ACg8ocIqzrmL5tUsbq79U2rvJAz14Jd2voKi443Vi8zmNjMVlhV4BA=s120-c-rp-mo-br100',
    date: '2026-01-14',
  },
  {
    id: 'Ci9DQUlRQUNvZENodHljRjlvT2sxYVExQmFkak00ZDFOSmQwSnpkM0JWWW5Gc2FGRRAB',
    name: 'Lavanya D R Dhanya',
    content:
      'I recently purchased a refurbished laptop and the experience was better than expected. The laptop looks neat with minimal scratches, boots fast, and works smoothly for office work and browsing. All essential parts like keyboard, display, and ports are working properly. Considering the price, this is a very good deal. Good option if you’re on a budget.',
    rating: 4,
    avatarUrl:
      'https://lh3.googleusercontent.com/a-/ALV-UjWWwlcUAgiB7TJzrP0sGGkDp4lgVX84nxS1iNAbG7llyltY0fT9gw=s120-c-rp-mo-br100',
    date: '2026-01-13',
  },
  {
    id: 'Ci9DQUlRQUNvZENodHljRjlvT2pKWGJHeFNhVkIyTW1Ob1owODNlREZRTkZaaFdtYxAB',
    name: 'Gagan RM',
    content:
      'I have purchased nearly 3–4 laptops from this seller, mainly Dell and Lenovo models, and my experience has been consistently good. I received the laptops at a very reasonable price with higher configuration specifications. They refurbish the laptops properly and ensure they are in excellent condition. If any component like the keyboard or touchpad is not working in the old laptop, they replace it with a new one. Similarly, if the SSD health is low, they replace it with a new SSD.\n\nI purchased three laptops in person without any issues. Recently, I purchased one laptop for delivery to another location. It was packed very well and sent through courier. Unfortunately, after about 20 days, the battery was not providing proper backup. When I contacted them, they handled the issue very calmly and professionally and replaced the battery free of cost.\n\nI interacted with a person named Kumar, who is very knowledgeable and helpful. Overall, I am very satisfied with their service and would definitely recommend them to others looking for refurbished laptops.',
    rating: 4,
    avatarUrl:
      'https://lh3.googleusercontent.com/a-/ALV-UjVgsoj6v2tVUybn35D_SPU3jlwAKUnA-mvZn8V-ysWpwa4FeScJ=s120-c-rp-mo-ba2-br100',
    date: '2026-01-13',
  },
  {
    id: 'Ci9DQUlRQUNvZENodHljRjlvT2pGTVUyVmZaSE51WVZWNlVIVldTRzh5ZW01VGJXYxAB',
    name: 'Kiran L R',
    content:
      'We are delighted to source our desktops and laptops from Multisoft Solutions. Their recommendations have been excellent, pricing on refurbished hardware is very competitive, and the quality of the systems exceeded our expectations. We are also very satisfied with their prompt and reliable after-sales support.',
    rating: 5,
    avatarUrl:
      'https://lh3.googleusercontent.com/a-/ALV-UjW_T-6zZuUBDel_HuTHB31hnjEoci7OKAxnpXiXcpY1_fzG8IeA=s120-c-rp-mo-ba3-br100',
    date: '2026-01-13',
  },
  {
    id: 'Ci9DQUlRQUNvZENodHljRjlvT25CUVZuRk5XVU10UjFJMmJWVjFRMnA1WTJReVgyYxAB',
    name: 'Rekha Raveendra Navyatha',
    content:
      'We felt Multisoft as the best one stop solutions for laptops… amazing range, apt guidance and adequate price. Our daughter is so happy that she keeps boosting in front of her friends that ‘she got the laptop functionally meeting her requirements an effective price’',
    rating: 5,
    avatarUrl:
      'https://lh3.googleusercontent.com/a-/ALV-UjWtGNH6t8Ea1Gstwj68Ex5xe20ODrQ-IpHDqcAsST7-TRwm2lFrkw=s120-c-rp-mo-br100',
    date: '2025-10-17',
  },
];

export const testimonialsData = {
  multisoft_google: {
    title: 'What Our Customers Say',
    subtitle:
      'Our Google reviews reflect the trust and long-standing relationships we have built with customers over the years.',
    testimonials: googleReviews,
    design: 'marquee',
  },
  multisoft_grid: {
    title: 'Customer Feedback',
    subtitle: 'Real experiences from real customers.',
    testimonials: googleReviews,
    design: 'grid' as const,
    gridColumns: '3' as const,
  },
} satisfies Record<string, TestimonialsProps>;
