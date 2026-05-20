import type { LogLevel } from '../types';

interface LoggerOptions {
  logging?: boolean;
}

/**
 * Centered logging utility for the RBAC plugin.
 * Provides colorized output to distinguish between bypasses, grants, and skips.
 */
export class Logger {
  private enabled: boolean;

  constructor(options: LoggerOptions = {}) {
    this.enabled = options.logging ?? false;
  }

  private format(level: LogLevel, message: string, slug?: string): string {
    const colors = {
      debug: '\x1b[38;5;244m', // Gray
      info: '\x1b[34m', // Blue
      warn: '\x1b[33m', // Yellow
      error: '\x1b[31m', // Red
      success: '\x1b[32m', // Green
      reset: '\x1b[0m',
    };

    const prefix = `[RBAC][${level.toUpperCase()}]`;
    const slugPart = slug ? `[${slug}] ` : '';
    return `${colors[level as keyof typeof colors]}${prefix}${colors.reset} ${slugPart}${message}`;
  }

  debug(message: string, slug?: string) {
    if (this.enabled) console.log(this.format('debug', message, slug));
  }

  info(message: string, slug?: string) {
    if (this.enabled) console.log(this.format('info', message, slug));
  }

  warn(message: string, slug?: string) {
    if (this.enabled) console.log(this.format('warn', message, slug));
  }

  error(message: string, slug?: string) {
    if (this.enabled) console.log(this.format('error', message, slug));
  }

  success(message: string, slug?: string) {
    if (this.enabled) console.log(this.format('success', message, slug));
  }
}
