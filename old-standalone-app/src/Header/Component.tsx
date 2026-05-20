// import React from 'react'
// import { getCachedGlobal } from '@/utilities/getGlobals'
import { HeaderClient } from './Component.client';

// import type { Header } from '@/payload-types'

export interface Header {
  logo?: {
    image: {
      url: string;
    };
  };
  navItems?: {
    link: {
      label: string;
      url: string;
    };
  }[];
}

export async function Header() {
  // const headerData: Header = await getCachedGlobal('header', 1)()

  return (
    <HeaderClient
      data={{
        logo: {
          image: {
            url: '',
          },
        },
        navItems: [
          {
            link: {
              label: 'Home',
              url: '/',
            },
          },
        ],
      }}
    />
  );
}
