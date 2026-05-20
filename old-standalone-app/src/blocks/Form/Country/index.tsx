import { Label, ListBox, Select } from '@heroui/react';
import type { CountryField } from '@payloadcms/plugin-form-builder/types';
import type React from 'react';
import type { Control, FieldErrorsImpl } from 'react-hook-form';
import { Controller } from 'react-hook-form';

import { FieldError } from '../Error';
import { Width } from '../Width';
import { countryOptions } from './options';

export const Country: React.FC<
  CountryField & {
    control: Control;
    errors: Partial<FieldErrorsImpl>;
  }
> = ({ name, control, errors, label, required, width }) => {
  return (
    <Width width={width}>
      <Controller
        control={control}
        defaultValue=""
        name={name}
        rules={{ required }}
        render={({ field: { onChange, value } }) => {
          return (
            <Select
              className="w-full"
              placeholder={label}
              value={value || null}
              onChange={onChange}
              isRequired={required}
            >
              <Label>{label}</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {countryOptions.map(({ label: optionLabel, value: optionValue }) => {
                    return (
                      <ListBox.Item key={optionValue} textValue={optionLabel} id={optionValue}>
                        {optionLabel}
                      </ListBox.Item>
                    );
                  })}
                </ListBox>
              </Select.Popover>
            </Select>
          );
        }}
      />
      {errors[name] && <FieldError name={name} />}
    </Width>
  );
};
