'use client';
import { Alert } from '@heroui/react';
import type React from 'react';
import './rbac-ui.scss';

export interface ForbiddenErrorProps {
  message?: string;
  action?: string;
  resource?: string;
}

/**
 * User-friendly error component for forbidden access
 * Displays when RBAC denies access to a resource or action
 */
export const ForbiddenError: React.FC<ForbiddenErrorProps> = ({
  message = 'You do not have permission to perform this action.',
  action,
  resource,
}) => {
  return (
    <div className="flex justify-center items-center py-12 px-6">
      <Alert
        status="danger"
        className="max-w-xl shadow-lg border-none backdrop-blur-md bg-danger/10"
      >
        <Alert.Indicator />
        <Alert.Content>
          <Alert.Title className="text-xl font-bold mb-2">Access Denied</Alert.Title>
          <Alert.Description className="text-foreground/80 leading-relaxed mb-4">
            {message}
          </Alert.Description>

          {(action || resource) && (
            <div className="flex flex-col gap-2 p-4 bg-background/50 rounded-lg border border-danger/20 mb-4">
              {action && (
                <span className="text-sm">
                  <span className="font-semibold text-danger-800">Action:</span> {action}
                </span>
              )}
              {resource && (
                <span className="text-sm">
                  <span className="font-semibold text-danger-800">Resource:</span> {resource}
                </span>
              )}
            </div>
          )}

          <p className="text-xs text-foreground/50 italic">
            If you believe you should have access, please contact your administrator.
          </p>
        </Alert.Content>
      </Alert>
    </div>
  );
};
