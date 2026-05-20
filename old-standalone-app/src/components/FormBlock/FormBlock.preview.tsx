'use client';

import type React from 'react';
import { FormBlock } from './FormBlock';
import { formBlockData } from './FormBlock.data';

export const FormBlockPreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <FormBlock {...formBlockData.contact_multisoft} />
    </div>
  );
};
