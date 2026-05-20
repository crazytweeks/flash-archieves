'use client';

import { Button, FieldError, Form, TextField } from '@heroui/react';
import type React from 'react';

export interface NewsletterSignupProps {
  title?: string;
  description?: string;
  placeholder?: string;
  buttonLabel?: string;
}

export const NewsletterSignup: React.FC<NewsletterSignupProps> = ({
  title = 'Stay Ahead of the Curve',
  description = 'Join 50,000+ enterprise leaders receiving our weekly insights on modern architecture and AI.',
  placeholder = 'corporate@email.com',
  buttonLabel = 'Subscribe',
}) => {
  return (
    <section className="mx-auto max-w-4xl px-6 py-24 text-center">
      <div className="rounded-[3rem] bg-accent p-12 text-white shadow-2xl ring-1 ring-white/20">
        <h2 className="mb-4 text-4xl font-black tracking-tight">{title}</h2>
        <p className="mb-10 text-lg font-medium opacity-80">{description}</p>

        <Form
          className="flex flex-col gap-4 sm:flex-row sm:items-start"
          validationBehavior="native"
        >
          <TextField name="email" type="email" isRequired className="flex-grow">
            <div className="relative">
              <input
                type="email"
                placeholder={placeholder}
                className="w-full rounded-2xl bg-white/10 px-6 py-5 font-bold text-white placeholder:text-white/40 ring-1 ring-white/20 focus:bg-white/20 focus:outline-none focus:ring-accent"
              />
            </div>
            <FieldError className="mt-2 text-xs font-bold text-white" />
          </TextField>
          <Button
            type="submit"
            variant="secondary"
            className="bg-white text-accent hover:bg-white/90 px-10 py-5 font-black uppercase tracking-widest h-[62px]"
          >
            {buttonLabel}
          </Button>
        </Form>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] opacity-40">
          Zero spam. Pure intelligence. Unsubscribe anytime.
        </p>
      </div>
    </section>
  );
};
