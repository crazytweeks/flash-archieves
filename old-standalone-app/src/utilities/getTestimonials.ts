import { z } from 'zod';
import reviewsData from '../data/google-reviews.json';

const ReviewSchema = z.object({
  review_id: z.string(),
  author_title: z.string(),
  author_image: z.string().nullable().optional(),
  review_text: z.string().nullable(),
  review_rating: z.number(),
  review_datetime_utc: z.string().optional(),
});

export type RawReview = z.infer<typeof ReviewSchema>;

export interface Testimonial {
  id: string;
  name: string;
  content: string;
  rating: number;
  avatarUrl?: string;
  role?: string;
  company?: string;
  date?: string;
}

export interface TestimonialFilter {
  minRating?: number;
  limit?: number;
}

export function getGoogleTestimonials(filter: TestimonialFilter = {}): Testimonial[] {
  const { minRating = 0, limit = 20 } = filter;
  const result = z.array(ReviewSchema).safeParse(reviewsData);

  if (!result.success) {
    console.error('Failed to parse google-reviews.json:', result.error);
    return [];
  }

  const reviews = result.data
    .filter((r) => r.review_text && r.review_text.length > 10) // Filter short or empty reviews
    .filter((r) => r.review_rating >= minRating)
    .map((r) => ({
      id: r.review_id,
      name: r.author_title,
      content: r.review_text || '',
      rating: r.review_rating,
      avatarUrl: r.author_image || undefined,
      role: 'Verified Customer',
      company: 'Google Review',
      date: r.review_datetime_utc,
    }));

  // Randomize reviews
  const shuffled = reviews.sort(() => 0.5 - Math.random());

  // Return limited
  return shuffled.slice(0, limit);
}
