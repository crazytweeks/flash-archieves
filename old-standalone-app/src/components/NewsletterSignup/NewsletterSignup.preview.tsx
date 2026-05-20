'use client';

import type React from 'react';
import { NewsletterSignup } from './NewsletterSignup';
import { newsletterSignupData } from './NewsletterSignup.data';

export const NewsletterSignupPreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <NewsletterSignup {...newsletterSignupData.multisoft_newsletter} />
    </div>
  );
};
