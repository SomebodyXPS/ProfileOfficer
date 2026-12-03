import {
  documentBackupSchema,
  safeParseProfileDocument,
} from './schema';
import { SCHEMA_VERSION, type ProfileDocument } from '../types/document';
import { generateId } from './uuid';

function slugifyFilename(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'profileofficer-document'
  );
}

function triggerJsonDownload(filename: string, payload: unknown): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportDocumentJson(doc: ProfileDocument): void {
  const filename = `${slugifyFilename(doc.title)}.profileofficer.json`;
  triggerJsonDownload(filename, doc);
}

export function exportBackupJson(documents: ProfileDocument[]): void {
  const dateStamp = new Date().toISOString().slice(0, 10);
  triggerJsonDownload(`profileofficer-backup-${dateStamp}.json`, {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    documents,
  });
}

function rehydrateDocument(doc: ProfileDocument): ProfileDocument {
  const now = new Date().toISOString();
  return {
    ...doc,
    id: generateId(),
    schemaVersion: SCHEMA_VERSION,
    createdAt: doc.createdAt || now,
    updatedAt: now,
    personal: {
      ...doc.personal,
      links: doc.personal.links.map((link) => ({ ...link, id: generateId() })),
    },
    sections: doc.sections.map((section) => ({
      ...section,
      id: generateId(),
      items: section.items.map((item) => ({ ...item, id: generateId() })),
    })),
  };
}

export interface ImportResult {
  ok: true;
  documents: ProfileDocument[];
}

export interface ImportFailure {
  ok: false;
  error: string;
}

export function parseImportedJson(rawText: string): ImportResult | ImportFailure {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Invalid JSON file. Please select a valid ProfileOfficer export.' };
  }

  const singleCheck = safeParseProfileDocument(parsedJson);
  if (singleCheck.success) {
    return {
      ok: true,
      documents: [rehydrateDocument(singleCheck.data)],
    };
  }

  const backupCheck = documentBackupSchema.safeParse(parsedJson);
  if (backupCheck.success) {
    if (backupCheck.data.documents.length === 0) {
      return { ok: false, error: 'This backup file contains no documents.' };
    }
    return {
      ok: true,
      documents: backupCheck.data.documents.map(rehydrateDocument),
    };
  }

  return {
    ok: false,
    error: 'File format does not match the ProfileOfficer document schema.',
  };
}
