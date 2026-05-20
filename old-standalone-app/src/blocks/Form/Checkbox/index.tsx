'use client';
import { Checkbox as HeroCheckbox } from '@heroui/react';
import type { CheckboxField } from '@payloadcms/plugin-form-builder/types';
import type React from 'react';
import type { Control, FieldErrorsImpl } from 'react-hook-form';
import { Controller } from 'react-hook-form';

import { FieldError } from '../Error';
import { Width } from '../Width';

export const Checkbox: React.FC<
  CheckboxField & {
    control: Control;
    errors: Partial<FieldErrorsImpl>;
  }
> = ({ name, defaultValue, errors, label, required, width, control }) => {
  return (
    <Width width={width}>
      <Controller
        control={control}
        name={name}
        defaultValue={defaultValue}
        rules={{ required }}
        render={({ field: { onChange, value } }) => (
          <HeroCheckbox isSelected={value} onChange={onChange} id={name}>
            {label}
            {required && (
              <span className="text-danger ml-1">
                * <span className="sr-only">(required)</span>
              </span>
            )}
          </HeroCheckbox>
        )}
      />
      {errors[name] && <FieldError name={name} />}
    </Width>
  );
};
