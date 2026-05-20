'use client';
import { Tabs } from '@heroui/react';
import type React from 'react';

export interface ViewToggleProps {
  currentView: 'default' | 'table';
  onToggle: (view: 'default' | 'table') => void;
}

/**
 * Toggle component to switch between default and table views
 * for managing role permissions.
 */
export const ViewToggle: React.FC<ViewToggleProps> = ({ currentView, onToggle }) => {
  return (
    <div className="flex justify-end mb-4">
      <Tabs
        aria-label="View Toggle"
        selectedKey={currentView}
        onSelectionChange={(key) => onToggle(key as 'default' | 'table')}
      >
        <Tabs.ListContainer>
          <Tabs.List aria-label="View Mode" className="rounded-full">
            <Tabs.Tab id="default">
              List View
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="table">
              Table View
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>
    </div>
  );
};
