import { createTransform } from './transform';
import type { PayloadAdapter, PayloadAdapterParams } from './types';

export const payloadAdapter: PayloadAdapter = (params: PayloadAdapterParams) => {
  const { payloadClient, adapterConfig } = params;
  const { enableDebugLogs = false } = adapterConfig;

  return (options: any) => {
    const { transformInput, transformOutput, operatorToPayload, getCollectionSlug, singleIdQuery } =
      createTransform(options, enableDebugLogs);

    const { idType = 'text' } = adapterConfig;

    return {
      id: 'payload-adapter',
      create: async ({ model, data, select }: any) => {
        const slug = getCollectionSlug(model as any);
        const transformedData = transformInput({
          data,
          model: model as any,
          idType,
          payload: payloadClient as any,
        });

        const doc = await (payloadClient as any).create({
          collection: slug as any,
          data: transformedData,
          select: select as any,
        });

        return transformOutput({
          doc,
          model: model as any,
          payload: payloadClient as any,
        });
      },

      findOne: async ({ model, where, select }: any) => {
        const slug = getCollectionSlug(model as any);
        const payloadWhere = (where || []).reduce((acc: any, w: any) => {
          const operator = operatorToPayload(w.operator, w.value);
          acc[w.field] = operator;
          return acc;
        }, {});

        const id = singleIdQuery(payloadWhere);

        let doc;
        if (id) {
          doc = await (payloadClient as any).findByID({
            collection: slug as any,
            id,
            select: select as any,
          });
        } else {
          const { docs } = await (payloadClient as any).find({
            collection: slug as any,
            where: payloadWhere,
            limit: 1,
            select: select as any,
          });
          doc = docs[0];
        }

        if (!doc) return null;
        return transformOutput({
          doc,
          model: model as any,
          payload: payloadClient as any,
        });
      },

      findMany: async ({ model, where, limit, offset, sortBy, select }: any) => {
        const slug = getCollectionSlug(model as any);
        const payloadWhere = (where || []).reduce((acc: any, w: any) => {
          const operator = operatorToPayload(w.operator, w.value);
          acc[w.field] = operator;
          return acc;
        }, {});

        const { docs } = await (payloadClient as any).find({
          collection: slug as any,
          where: payloadWhere,
          limit: limit ?? 10,
          page: offset ? Math.floor(offset / (limit || 10)) + 1 : 1,
          sort: sortBy?.field
            ? `${sortBy.direction === 'desc' ? '-' : ''}${sortBy.field}`
            : undefined,
          select: select as any,
        });

        return docs.map((doc: any) =>
          transformOutput({
            doc,
            model: model as any,
            payload: payloadClient as any,
          })
        );
      },

      update: async ({ model, where, update, select }: any) => {
        const slug = getCollectionSlug(model as any);
        const payloadWhere = (where || []).reduce((acc: any, w: any) => {
          const operator = operatorToPayload(w.operator, w.value);
          acc[w.field] = operator;
          return acc;
        }, {});

        const id = singleIdQuery(payloadWhere);
        let docToUpdate;
        if (id) {
          docToUpdate = { id };
        } else {
          const { docs } = await (payloadClient as any).find({
            collection: slug as any,
            where: payloadWhere,
            limit: 1,
          });
          docToUpdate = docs[0];
        }

        if (!docToUpdate) return null;

        const doc = await (payloadClient as any).update({
          collection: slug as any,
          id: docToUpdate.id,
          data: transformInput({
            data: update,
            model: model as any,
            idType,
            payload: payloadClient as any,
          }),
          select: select as any,
        });

        return transformOutput({
          doc,
          model: model as any,
          payload: payloadClient as any,
        });
      },

      delete: async ({ model, where }: any) => {
        const slug = getCollectionSlug(model as any);
        const payloadWhere = (where || []).reduce((acc: any, w: any) => {
          const operator = operatorToPayload(w.operator, w.value);
          acc[w.field] = operator;
          return acc;
        }, {});

        const id = singleIdQuery(payloadWhere);
        let docToDelete;
        if (id) {
          docToDelete = { id };
        } else {
          const { docs } = await (payloadClient as any).find({
            collection: slug as any,
            where: payloadWhere,
            limit: 1,
          });
          docToDelete = docs[0];
        }

        if (!docToDelete) return;

        await (payloadClient as any).delete({
          collection: slug as any,
          id: docToDelete.id,
        });
      },
    };
  };
};
