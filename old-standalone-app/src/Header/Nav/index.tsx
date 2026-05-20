'use client';

// import type { Header as HeaderType } from '@/payload-types'

import { SearchIcon } from 'lucide-react';
import Link from 'next/link';
import { CMSLink } from '@/components/payload/Link';
import type { Header } from '../Component';

export const HeaderNav: React.FC<{ data: Header }> = ({ data }) => {
  const navItems = data?.navItems || [];

  return (
    <nav className="flex gap-3 items-center">
      {navItems.map(({ link }, _i) => {
        return <CMSLink key={link.url} {...link} appearance="link" />;
      })}
      <Link href="/search">
        <span className="sr-only">Search</span>
        <SearchIcon className="w-5 text-primary" />
      </Link>
    </nav>
  );
};
