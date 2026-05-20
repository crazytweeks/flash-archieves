'use client';
import { Input, Label } from '@heroui/react';
import type { EmailField } from '@payloadcms/plugin-form-builder/types';
import type React from 'react';
import type { FieldErrorsImpl, FieldValues, UseFormRegister } from 'react-hook-form';

import { FieldError } from '../Error';
import { Width } from '../Width';

export const Email: React.FC<
  EmailField & {
    errors: Partial<FieldErrorsImpl>;
    register: UseFormRegister<FieldValues>;
  }
> = ({ name, defaultValue, errors, label, register, required, width }) => {
  return (
    <Width width={width}>
      <div className="flex flex-col gap-1.5 mb-2">
        <Label htmlFor={name}>
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </Label>
        <Input
          defaultValue={defaultValue}
          id={name}
          type="email"
          {...register(name, { pattern: /^\S[^\s@]*@\S+$/, required })}
        />
      </div>
      {errors[name] && <FieldError name={name} />}
    </Width>
  );
};
