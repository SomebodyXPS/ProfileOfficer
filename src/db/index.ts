import Dexie, { type Table } from 'dexie';
import type { ProfileDocument } from '../types/document';

export interface AppMetaRecord {
  key: string;
  value: string;
  updatedAt: string;
}

export type StorageErrorCode = 'quota-exceeded' | 'unavailable' | 'unknown';

export class StorageError extends Error {
  readonly code: StorageErrorCode;

  constructor(code: StorageErrorCode, message: string, cause?: unknown) {
    super(message);
    this.name = 'StorageError';
    this.code = code;
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

export class ProfileOfficerDB extends Dexie {
  documents!: Table<ProfileDocument, string>;
  meta!: Table<AppMetaRecord, string>;

  constructor() {
    super('ProfileOfficerDB');
    this.version(1).stores({
      documents: 'id, mode, updatedAt, createdAt, title',
      meta: 'key, updatedAt',
    });
  }
}

export const db = new ProfileOfficerDB();

export function classifyStorageError(error: unknown): StorageError {
  if (error instanceof StorageError) {
    return error;
  }

  const errName = error instanceof Error ? error.name : '';
  const errMessage = error instanceof Error ? error.message : String(error);

  if (
    errName === 'QuotaExceededError' ||
    /quota|storage full|disk space/i.test(errMessage)
  ) {
    return new StorageError(
      'quota-exceeded',
      'Browser storage is full. Export a JSON backup or delete older documents.',
      error,
    );
  }

  if (
    errName === 'SecurityError' ||
    errName === 'InvalidStateError' ||
    errName === 'OpenFailedError' ||
    /indexeddb|backing store|private/i.test(errMessage)
  ) {
    return new StorageError(
      'unavailable',
      'IndexedDB is unavailable in this browser context. Using temporary session storage.',
      error,
    );
  }

  return new StorageError('unknown', errMessage || 'Unexpected local storage error.', error);
}
