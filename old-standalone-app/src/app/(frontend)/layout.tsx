import type { Metadata } from 'next';
import { LayoutShell } from '@/components/LayoutShell';
import { ThemeProvider } from '@/components/ThemeProvider';
import './styles.css';

export const metadata: Metadata = {
  description:
    'Multisoft Solutions - Premier IT hardware and chip-level service provider in Bengaluru since 1996.',
  title: 'Multisoft Solutions | Laptop Repair & Refurbished Sales in Bengaluru',
};

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props;

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <LayoutShell>{children}</LayoutShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
