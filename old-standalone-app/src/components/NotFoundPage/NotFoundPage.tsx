import { Link } from '@heroui/react';
import type React from 'react';

export interface NotFoundPageProps {
  title?: string;
  message?: string;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  title = '404 - Logic Failure',
  message = 'The requested resource does not exist in the Multisoft database. It may have been decommissioned or migrated to a different sector.',
}) => {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <div className="mb-8 text-[12rem] font-black leading-none text-accent opacity-10 md:text-[20rem]">
        404
      </div>
      <div className="relative -mt-32 md:-mt-48">
        <h1 className="mb-4 text-4xl font-black md:text-6xl">{title}</h1>
        <p className="mx-auto mb-12 max-w-xl text-lg font-medium text-foreground/60">{message}</p>
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-16 items-center justify-center rounded-2xl bg-primary px-10 text-lg font-black uppercase tracking-widest text-white shadow-2xl"
          >
            Return to Nexus
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-16 items-center justify-center rounded-2xl bg-secondary px-10 text-lg font-bold text-foreground"
          >
            Contact Specialist
          </Link>
        </div>
      </div>
    </section>
  );
};
