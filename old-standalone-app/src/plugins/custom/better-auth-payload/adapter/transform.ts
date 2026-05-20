import type { BetterAuthOptions } from 'better-auth';
import type { DBFieldAttribute } from 'better-auth/db';
import { getAuthTables } from 'better-auth/db';
import {
  type BasePayload,
  type CollectionSlug,
  flattenAllFields,
  type Where as PayloadWhere,
} from 'payload';
import type { ModelKey } from '../generated-types';
import {
  getCollectionByModelKey,
  getCollectionFieldNameByFieldKeyUntyped,
  getFieldKeyByCollectionFieldName,
} from '../helpers/get-collection';

export const createTransform = (options: BetterAuthOptions, enableDebugLogs: boolean) => {
  const schema = getAuthTables(options);

  function debugLog(message: any[]) {
    if (enableDebugLogs) {
      console.log(`[payload-db-adapter]`, ...message);
    }
  }

  function getCollectionSlug(model: ModelKey): CollectionSlug {
    const collection = (schema as any)?.[model]?.modelName || model;
    return collection as CollectionSlug;
  }

  function isPayloadRelationship(
    payload: BasePayload,
    collectionSlug: string,
    fieldName: string
  ): boolean {
    if (!payload.collections) return false;
    const collections = payload.collections as any;
    const collection = collections[collectionSlug];
    if (!collection) return false;

    const fields = flattenAllFields({ fields: collection.config.fields });
    const field = fields.find((f) => f.name === fieldName);

    return field?.type === 'relationship' || field?.type === 'upload';
  }

  function getFieldName(model: ModelKey, field: string): string {
    if (['id', '_id'].includes(field)) {
      return field;
    }
    const fieldDefinition = (schema as any)[model]?.fields[field];
    return fieldDefinition?.fieldName || field;
  }

  function isRelationshipField(
    fieldKey: string,
    schemaFields: Record<string, DBFieldAttribute>
  ): boolean {
    return schemaFields[fieldKey]?.references !== undefined;
  }

  function singleIdQuery(where: PayloadWhere) {
    if (!where || 'and' in where || 'or' in where) return null;
    if (['id', '_id'].some((field) => field in where)) {
      const idField = 'id' in where ? 'id' : '_id';
      const condition = (where as any)[idField];
      if (
        condition &&
        typeof condition === 'object' &&
        !Array.isArray(condition) &&
        'equals' in condition
      ) {
        const value = condition.equals;
        if (typeof value === 'string' || typeof value === 'number') {
          return value;
        }
      }
    }
    return null;
  }

  function normalizeData({
    key,
    value,
    isRelatedField,
    idType,
  }: {
    key: string;
    value: any;
    isRelatedField: boolean;
    idType: 'number' | 'text';
  }) {
    if (value === null || value === undefined) return value;

    if (['id', '_id'].includes(key)) {
      if (typeof value === 'string' && idType === 'number') {
        const parsed = parseInt(value, 10);
        return !isNaN(parsed) ? parsed : value;
      }
      if (typeof value === 'number' && idType === 'text') return String(value);
    }

    if (isRelatedField) {
      if (typeof value === 'string' && idType === 'number') {
        const parsed = parseInt(value, 10);
        return !isNaN(parsed) ? parsed : value;
      } else if (typeof value === 'number' && idType === 'text') {
        return String(value);
      }
      if (Array.isArray(value)) {
        return value.map((id) => {
          if (id === null || id === undefined) return id;
          if (idType === 'number' && typeof id === 'string') {
            const parsed = parseInt(id, 10);
            return !isNaN(parsed) ? parsed : id;
          } else if (idType === 'text' && typeof id === 'number') {
            return String(id);
          }
          return id;
        });
      }
    }

    if (key === 'role' || key === 'roles') {
      if (typeof value === 'string') {
        return value.split(',').map((role: string) => role.trim().toLowerCase());
      }
      return value;
    }

    return value;
  }

  function transformInput({
    data,
    model,
    idType,
    payload,
  }: {
    data: Record<string, any>;
    model: ModelKey;
    idType: 'number' | 'text';
    payload: BasePayload;
  }): Record<string, any> {
    const transformedData: Record<string, any> = {};
    const schemaFields = (schema as any)?.[model]?.fields ?? {};
    const collectionSlug = getCollectionSlug(model);
    const collectionConfig = getCollectionByModelKey(payload.collections, model);

    Object.entries(data).forEach(([key, value]) => {
      if (value === null || value === undefined) return;
      const targetFieldName = schemaFields[key]?.fieldName || key;
      const isRelatedField =
        isRelationshipField(key, schemaFields) ||
        isPayloadRelationship(payload, collectionSlug, targetFieldName);

      const normalizedData = normalizeData({ idType, key, value, isRelatedField });
      const targetFieldKey = getCollectionFieldNameByFieldKeyUntyped(
        collectionConfig,
        targetFieldName
      );
      transformedData[targetFieldKey] = normalizedData;
    });

    return transformedData;
  }

  function transformOutput<T extends Record<string, any> | null>({
    doc,
    model,
    payload,
  }: {
    doc: T;
    model: ModelKey;
    payload: BasePayload;
  }): T {
    if (!doc || typeof doc !== 'object') return doc;
    const result = { ...doc };
    const collectionConfig = getCollectionByModelKey(payload.collections, model);

    Object.keys(result).forEach((key) => {
      const targetFieldKey = getFieldKeyByCollectionFieldName(collectionConfig, key);
      if (targetFieldKey !== key) {
        result[targetFieldKey] = result[key];
        delete result[key];
      }
    });

    // Handle string IDs and Dates
    Object.entries(result).forEach(([key, value]) => {
      if (['id', '_id'].includes(key)) {
        result[key] = String(value);
      }
      // Simplified: always check for date-like strings
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
        result[key] = new Date(value);
      }
    });

    return result as T;
  }

  function operatorToPayload(operator: string, value: any): Record<string, any> {
    switch (operator) {
      case 'eq':
        return { equals: value };
      case 'ne':
        return { not_equals: value };
      case 'gt':
        return { greater_than: value };
      case 'gte':
        return { greater_than_equal: value };
      case 'lt':
        return { less_than: value };
      case 'lte':
        return { less_than_equal: value };
      case 'contains':
        return { contains: value };
      case 'in':
        return { in: value };
      default:
        return { equals: value };
    }
  }

  return {
    transformInput,
    transformOutput,
    operatorToPayload,
    getCollectionSlug,
    singleIdQuery,
  };
};
