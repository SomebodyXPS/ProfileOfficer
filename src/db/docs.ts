import { safeParseProfileDocument } from '../lib/schema';
import { generateId } from '../lib/uuid';
import type { DocumentMode, ProfileDocument } from '../types/document';
import {
  classifyStorageError,
  db,
  type AppMetaRecord,
  type StorageErrorCode,
} from './index';

export interface StorageStatus {
  mode: 'indexeddb' | 'memory-fallback';
  issue: StorageErrorCode | null;
  message: string | null;
}

const memoryDocs = new Map<string, ProfileDocument>();
const memoryMeta = new Map<string, AppMetaRecord>();

let storageStatus: StorageStatus = {
  mode: 'indexeddb',
  issue: null,
  message: null,
};

function markFallback(error: unknown): StorageStatus {
  const classified = classifyStorageError(error);
  storageStatus = {
    mode: 'memory-fallback',
    issue: classified.code,
    message: classified.message,
  };
  return storageStatus;
}

function clearStorageIssue(): void {
  if (storageStatus.mode === 'indexeddb') {
    storageStatus = { mode: 'indexeddb', issue: null, message: null };
  }
}

export function getStorageStatus(): StorageStatus {
  return storageStatus;
}

export async function createDocument(doc: ProfileDocument): Promise<ProfileDocument> {
  const now = new Date().toISOString();
  const next: ProfileDocument = {
    ...doc,
    id: doc.id || generateId(),
    createdAt: doc.createdAt || now,
    updatedAt: now,
  };

  memoryDocs.set(next.id, next);

  try {
    await db.documents.put(next);
    clearStorageIssue();
    return next;
  } catch (error) {
    markFallback(error);
    return next;
  }
}

export async function getDocumentById(id: string): Promise<ProfileDocument | null> {
  try {
    const found = await db.documents.get(id);
    if (!found) {
      return memoryDocs.get(id) ?? null;
    }
    const parsed = safeParseProfileDocument(found);
    if (!parsed.success) {
      return memoryDocs.get(id) ?? null;
    }
    clearStorageIssue();
    return parsed.data;
  } catch (error) {
    markFallback(error);
    return memoryDocs.get(id) ?? null;
  }
}

export async function getAllDocuments(mode?: DocumentMode): Promise<ProfileDocument[]> {
  try {
    const rows = mode
      ? await db.documents.where('mode').equals(mode).toArray()
      : await db.documents.toArray();

    const valid: ProfileDocument[] = [];
    for (const row of rows) {
      const parsed = safeParseProfileDocument(row);
      if (parsed.success) {
        valid.push(parsed.data);
      }
    }

    for (const memDoc of memoryDocs.values()) {
      if ((!mode || memDoc.mode === mode) && !valid.some((d) => d.id === memDoc.id)) {
        valid.push(memDoc);
      }
    }

    clearStorageIssue();
    return valid.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch (error) {
    markFallback(error);
    return Array.from(memoryDocs.values())
      .filter((d) => !mode || d.mode === mode)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
}

export async function updateDocument(doc: ProfileDocument): Promise<ProfileDocument> {
  const updated: ProfileDocument = {
    ...doc,
    updatedAt: new Date().toISOString(),
  };

  memoryDocs.set(updated.id, updated);

  try {
    await db.documents.put(updated);
    clearStorageIssue();
    return updated;
  } catch (error) {
    const status = markFallback(error);
    if (status.issue === 'quota-exceeded') {
      throw classifyStorageError(error);
    }
    return updated;
  }
}

export async function duplicateDocument(id: string): Promise<ProfileDocument | null> {
  const source = await getDocumentById(id);
  if (!source) {
    return null;
  }

  const now = new Date().toISOString();
  const clone: ProfileDocument = {
    ...structuredClone(source),
    id: generateId(),
    title: `${source.title} (Copy)`,
    createdAt: now,
    updatedAt: now,
  };

  return createDocument(clone);
}

export async function deleteDocument(id: string): Promise<void> {
  memoryDocs.delete(id);

  try {
    await db.documents.delete(id);
    clearStorageIssue();
  } catch (error) {
    markFallback(error);
  }
}

export async function getMetaValue(key: string): Promise<string | null> {
  try {
    const record = await db.meta.get(key);
    if (record) {
      return record.value;
    }
    return memoryMeta.get(key)?.value ?? null;
  } catch (error) {
    markFallback(error);
    return memoryMeta.get(key)?.value ?? null;
  }
}

export async function setMetaValue(key: string, value: string): Promise<void> {
  const record: AppMetaRecord = {
    key,
    value,
    updatedAt: new Date().toISOString(),
  };

  memoryMeta.set(key, record);

  try {
    await db.meta.put(record);
    clearStorageIssue();
  } catch (error) {
    markFallback(error);
  }
}
