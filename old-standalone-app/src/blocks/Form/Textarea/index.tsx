import { TextArea as HeroTextArea, Label } from '@heroui/react';
import type { TextField } from '@payloadcms/plugin-form-builder/types';
import type React from 'react';
import type { FieldErrorsImpl, FieldValues, UseFormRegister } from 'react-hook-form';

import { FieldError } from '../Error';
import { Width } from '../Width';

export const Textarea: React.FC<
  TextField & {
    errors: Partial<FieldErrorsImpl>;
    register: UseFormRegister<FieldValues>;
    rows?: number;
  }
> = ({ name, defaultValue, errors, label, register, required, rows = 3, width }) => {
  return (
    <Width width={width}>
      <div className="flex flex-col gap-1.5 mb-2">
        <Label htmlFor={name}>
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </Label>
        <HeroTextArea
          defaultValue={defaultValue}
          id={name}
          rows={rows}
          {...register(name, { required: required })}
        />
      </div>
      {errors[name] && <FieldError name={name} />}
    </Width>
  );
};
