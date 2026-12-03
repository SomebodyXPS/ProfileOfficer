import { z } from 'zod';
import { SCHEMA_VERSION, type ProfileDocument } from '../types/document';

export const documentModeSchema = z.enum(['resume', 'cv']);

export const templateIdSchema = z.enum(['minimal', 'modern', 'sidebar', 'academic']);

export const pageFormatSchema = z.enum(['a4', 'letter']);

export const fontFamilyIdSchema = z.enum(['sans', 'serif', 'editorial', 'mono']);

export const sectionKindSchema = z.enum([
  'summary',
  'experience',
  'education',
  'projects',
  'skills',
  'certifications',
  'languages',
  'publications',
  'awards',
  'custom',
]);

export const socialLinkSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  url: z.string(),
});

export const personalInfoSchema = z.object({
  fullName: z.string(),
  headline: z.string(),
  email: z.string(),
  phone: z.string(),
  location: z.string(),
  website: z.string(),
  photoDataUrl: z.string().optional(),
  links: z.array(socialLinkSchema),
});

export const entryItemSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  subtitle: z.string(),
  meta: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  current: z.boolean(),
  description: z.string(),
  highlights: z.array(z.string()),
  tags: z.array(z.string()),
  url: z.string(),
});

export const sectionSchema = z.object({
  id: z.string().min(1),
  kind: sectionKindSchema,
  title: z.string(),
  visible: z.boolean(),
  content: z.string(),
  items: z.array(entryItemSchema),
});

export const designConfigSchema = z.object({
  template: templateIdSchema,
  fontFamily: fontFamilyIdSchema,
  fontSizePt: z.number().min(8).max(16),
  lineHeight: z.number().min(1).max(2.2),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  marginMm: z.number().min(6).max(30),
  columns: z.union([z.literal(1), z.literal(2)]),
  sectionSpacing: z.number().min(4).max(32),
  pageFormat: pageFormatSchema,
});

export const profileDocumentSchema = z.object({
  id: z.string().min(1),
  mode: documentModeSchema,
  title: z.string().min(1),
  schemaVersion: z.number().int().min(1).default(SCHEMA_VERSION),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  personal: personalInfoSchema,
  design: designConfigSchema,
  sections: z.array(sectionSchema),
});

export const documentBackupSchema = z.object({
  schemaVersion: z.number().int().min(1),
  exportedAt: z.string().min(1),
  documents: z.array(profileDocumentSchema),
});

export type ValidatedDocument = z.infer<typeof profileDocumentSchema>;

export function parseProfileDocument(input: unknown): ProfileDocument {
  return profileDocumentSchema.parse(input);
}

export function safeParseProfileDocument(input: unknown) {
  return profileDocumentSchema.safeParse(input);
}
