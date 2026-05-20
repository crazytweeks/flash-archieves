import { Select as HeroSelect, Label, ListBox } from '@heroui/react';
import type { SelectField } from '@payloadcms/plugin-form-builder/types';
import type React from 'react';
import type { Control, FieldErrorsImpl } from 'react-hook-form';
import { Controller } from 'react-hook-form';

import { FieldError } from '../Error';
import { Width } from '../Width';

export const Select: React.FC<
  SelectField & {
    control: Control;
    errors: Partial<FieldErrorsImpl>;
  }
> = ({ name, control, errors, label, options, required, width, defaultValue }) => {
  return (
    <Width width={width}>
      <Controller
        control={control}
        defaultValue={defaultValue}
        name={name}
        rules={{ required }}
        render={({ field: { onChange, value } }) => {
          return (
            <HeroSelect
              className="w-full"
              placeholder={label}
              value={value || null}
              onChange={onChange}
              isRequired={required}
            >
              <Label>{label}</Label>
              <HeroSelect.Trigger>
                <HeroSelect.Value />
                <HeroSelect.Indicator />
              </HeroSelect.Trigger>
              <HeroSelect.Popover>
                <ListBox>
                  {options.map(({ label: optionLabel, value: optionValue }) => {
                    return (
                      <ListBox.Item key={optionValue} textValue={optionLabel} id={optionValue}>
                        {optionLabel}
                      </ListBox.Item>
                    );
                  })}
                </ListBox>
              </HeroSelect.Popover>
            </HeroSelect>
          );
        }}
      />
      {errors[name] && <FieldError name={name} />}
    </Width>
  );
};
