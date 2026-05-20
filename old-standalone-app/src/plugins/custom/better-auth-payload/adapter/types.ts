import type { BasePayload } from 'payload';

export type PayloadAdapterParams = {
  payloadClient: BasePayload | Promise<BasePayload>;
  adapterConfig: {
    enableDebugLogs?: boolean;
    idType: 'number' | 'text';
  };
};

export type PayloadAdapter = (params: PayloadAdapterParams) => (options: any) => any;
