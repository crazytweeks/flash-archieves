import Link from 'next/link';
import { CMSLink } from '@/components/payload/Link';
import { Logo } from '@/components/payload/Logo/Logo';
import { ThemeSelector } from '@/providers/Theme/ThemeSelector';

const navItems = [
  {
    link: {
      label: 'Home',
      url: '/',
    },
  },
];

export async function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-black dark:bg-card text-white">
      <div className="container py-8 gap-8 flex flex-col md:flex-row md:justify-between">
        <Link className="flex items-center" href="/">
          <Logo />
        </Link>
        <div className="flex flex-col-reverse items-start md:flex-row gap-4 md:items-center">
          <ThemeSelector />
          <nav className="flex flex-col md:flex-row gap-4">
            {navItems.map(({ link }, _i) => {
              return <CMSLink className="text-white" key={link.url} {...link} />;
            })}
          </nav>
        </div>
      </div>
    </footer>
  );
}
