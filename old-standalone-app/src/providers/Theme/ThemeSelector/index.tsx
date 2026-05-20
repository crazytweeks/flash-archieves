'use client';

import { ListBox, Select } from '@heroui/react';
import React, { useState } from 'react';
import { useTheme } from '..';
import type { Theme } from './types';
import { themeLocalStorageKey } from './types';

export const ThemeSelector: React.FC = () => {
  const { setTheme } = useTheme();
  const [value, setValue] = useState<string | null>('auto');

  const onThemeChange = (key: React.Key | React.Key[] | null) => {
    if (key === null) return;
    const val = Array.isArray(key) ? String(key[0]) : String(key);
    const themeToSet = val as Theme | 'auto';
    if (themeToSet === 'auto') {
      setTheme(null);
      setValue('auto');
    } else {
      setTheme(themeToSet);
      setValue(themeToSet);
    }
  };

  React.useEffect(() => {
    const preference = window.localStorage.getItem(themeLocalStorageKey);
    setValue(preference ?? 'auto');
  }, []);

  return (
    <Select
      onChange={onThemeChange}
      value={value}
      placeholder="Theme"
      aria-label="Select a theme"
      className="max-w-xs"
    >
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          <ListBox.Item key="auto" id="auto">
            Auto
          </ListBox.Item>
          <ListBox.Item key="light" id="light">
            Light
          </ListBox.Item>
          <ListBox.Item key="dark" id="dark">
            Dark
          </ListBox.Item>
        </ListBox>
      </Select.Popover>
    </Select>
  );
};
