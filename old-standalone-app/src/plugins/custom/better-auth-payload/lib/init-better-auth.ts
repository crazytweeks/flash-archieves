import { betterAuth } from 'better-auth';
import type { BasePayload } from 'payload';
import { payloadAdapter } from '../adapter';
import type { BetterAuthReturn, PayloadAuthOptions } from '../types';

export function initBetterAuth<O extends PayloadAuthOptions>({
  payload,
  idType,
  options: { enableDebugLogs = false, ...restOptions },
}: {
  payload: BasePayload;
  idType: 'number' | 'text';
  options: any;
}): BetterAuthReturn<O> {
  return betterAuth({
    ...restOptions,
    database: payloadAdapter({
      payloadClient: payload,
      adapterConfig: {
        enableDebugLogs,
        idType: idType as 'number' | 'text',
      },
    }),
  }) as unknown as BetterAuthReturn<O>;
}
