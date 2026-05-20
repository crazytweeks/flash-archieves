/**
 * User Utilities for Cart Operations
 * Handles user authentication and cart identification
 */

import type { PayloadRequest, TypedUser } from 'payload';

export interface CartIdentifier {
  userId?: string;
  sessionId?: string;
  isAuthenticated: boolean;
}

/**
 * Get current user from request
 * Returns user object if authenticated, null otherwise
 */
export function getCurrentUser(req: PayloadRequest): TypedUser | null {
  return req.user || null;
}

/**
 * Get cart identifier based on authentication status
 * Authenticated users use userId, guests use sessionId
 */
export function getCartIdentifier(req: PayloadRequest, providedSessionId?: string): CartIdentifier {
  const user = getCurrentUser(req);

  if (user) {
    return {
      userId: user.id,
      isAuthenticated: true,
    };
  }

  // Guest user - require sessionId
  if (!providedSessionId) {
    throw new Error('Session ID required for guest users');
  }

  return {
    sessionId: providedSessionId,
    isAuthenticated: false,
  };
}

/**
 * Build where query for cart lookup
 * Uses userId for authenticated users, sessionId for guests
 */
export function buildCartWhereQuery(identifier: CartIdentifier) {
  if (identifier.isAuthenticated && identifier.userId) {
    return {
      user: {
        equals: identifier.userId,
      },
      status: {
        equals: 'active',
      },
    };
  }

  if (identifier.sessionId) {
    return {
      sessionId: {
        equals: identifier.sessionId,
      },
      status: {
        equals: 'active',
      },
    };
  }

  throw new Error('Invalid cart identifier');
}

/**
 * Get user email for order/checkout
 */
export function getUserEmail(user: TypedUser | null, fallbackEmail?: string): string {
  if (user?.collection === 'users' && user.email) {
    return user.email;
  }
  return fallbackEmail || 'guest@example.com';
}

/**
 * Get user name for order/checkout
 */
export function getUserName(user: TypedUser | null, fallbackName?: string): string {
  if (user?.collection === 'users' && (user as Record<string, unknown>).name) {
    return (user as Record<string, unknown>).name as string;
  }
  return fallbackName || 'Guest Customer';
}
