'use client';
import { type RowLabelProps, useRowLabel } from '@payloadcms/ui';

// import { Header } from '@/payload-types'

type Header = {
  navItems: {
    link: {
      label: string;
      url: string;
    };
  }[];
};

export const RowLabel: React.FC<RowLabelProps> = () => {
  const data = useRowLabel<NonNullable<Header['navItems']>[number]>();

  const label = data?.data?.link?.label
    ? `Nav item ${data.rowNumber !== undefined ? data.rowNumber + 1 : ''}: ${data?.data?.link?.label}`
    : 'Row';

  return <div>{label}</div>;
};
