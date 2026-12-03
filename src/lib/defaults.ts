import {
  SCHEMA_VERSION,
  type DesignConfig,
  type EntryItem,
  type ProfileDocument,
  type Section,
  type SectionKind,
  type SocialLink,
} from '../types/document';
import { generateId } from './uuid';

export const ACCENT_SWATCHES = [
  '#0066FF',
  '#0F172A',
  '#0284C7',
  '#059669',
  '#4F46E5',
  '#B45309',
];

export const SECTION_LABELS: Record<SectionKind, string> = {
  summary: 'Summary',
  experience: 'Experience',
  education: 'Education',
  projects: 'Projects',
  skills: 'Skills',
  certifications: 'Certifications',
  languages: 'Languages',
  publications: 'Publications',
  awards: 'Awards',
  custom: 'Custom Section',
};

export function createEmptyLink(): SocialLink {
  return {
    id: generateId(),
    label: '',
    url: '',
  };
}

export function createEmptyEntry(): EntryItem {
  return {
    id: generateId(),
    title: '',
    subtitle: '',
    meta: '',
    location: '',
    startDate: '',
    endDate: '',
    current: false,
    description: '',
    highlights: [],
    tags: [],
    url: '',
  };
}

export function createEmptySection(kind: SectionKind, title?: string): Section {
  return {
    id: generateId(),
    kind,
    title: title ?? SECTION_LABELS[kind],
    visible: true,
    content: '',
    items: kind === 'summary' ? [] : [createEmptyEntry()],
  };
}

function defaultDesign(overrides?: Partial<DesignConfig>): DesignConfig {
  return {
    template: 'minimal',
    fontFamily: 'sans',
    fontSizePt: 10.5,
    lineHeight: 1.45,
    accentColor: '#0066FF',
    marginMm: 16,
    columns: 1,
    sectionSpacing: 14,
    pageFormat: 'a4',
    ...overrides,
  };
}

export function createDefaultResume(title = 'Software Engineer Resume'): ProfileDocument {
  const now = new Date().toISOString();

  return {
    id: generateId(),
    mode: 'resume',
    title,
    schemaVersion: SCHEMA_VERSION,
    createdAt: now,
    updatedAt: now,
    personal: {
      fullName: 'Samir Rahman',
      headline: 'Product-Focused Software Engineer',
      email: 'samir.rahman@example.com',
      phone: '+1 (555) 234-8910',
      location: 'San Francisco, CA',
      website: 'samirrahman.dev',
      links: [
        { id: generateId(), label: 'GitHub', url: 'https://github.com/samirrahman' },
        { id: generateId(), label: 'LinkedIn', url: 'https://linkedin.com/in/samirrahman' },
      ],
    },
    design: defaultDesign({ template: 'minimal', columns: 1 }),
    sections: [
      {
        id: generateId(),
        kind: 'summary',
        title: 'Summary',
        visible: true,
        content:
          'Full-stack engineer with 5+ years of experience shipping fast, accessible web applications and resilient TypeScript services.',
        items: [],
      },
      {
        id: generateId(),
        kind: 'experience',
        title: 'Experience',
        visible: true,
        content: '',
        items: [
          {
            id: generateId(),
            title: 'Senior Frontend Engineer',
            subtitle: 'Kestrel Systems',
            meta: 'Full-time',
            location: 'San Francisco, CA',
            startDate: '2023-03',
            endDate: '',
            current: true,
            description: '',
            highlights: [
              'Led the design system migration to React 19 and strict TypeScript, cutting bundle size by 28%.',
              'Built local-first IndexedDB document caching for offline editing across 40k+ active workspaces.',
            ],
            tags: ['TypeScript', 'React', 'IndexedDB'],
            url: '',
          },
          {
            id: generateId(),
            title: 'Software Engineer',
            subtitle: 'MetricFlow',
            meta: 'Full-time',
            location: 'Remote',
            startDate: '2020-07',
            endDate: '2023-02',
            current: false,
            description: '',
            highlights: [
              'Designed interactive SVG charting and PDF export pipelines serving 120k monthly reports.',
            ],
            tags: ['Node.js', 'CSS Print'],
            url: '',
          },
        ],
      },
      {
        id: generateId(),
        kind: 'projects',
        title: 'Projects',
        visible: true,
        content: '',
        items: [
          {
            id: generateId(),
            title: 'Gridline CLI',
            subtitle: 'Open Source Maintainer',
            meta: 'MIT License',
            location: '',
            startDate: '2024',
            endDate: '',
            current: true,
            description: 'Zero-dependency terminal table formatter written in strict TypeScript.',
            highlights: [],
            tags: ['TypeScript', 'CLI'],
            url: 'https://github.com/samirrahman/gridline',
          },
        ],
      },
      {
        id: generateId(),
        kind: 'education',
        title: 'Education',
        visible: true,
        content: '',
        items: [
          {
            id: generateId(),
            title: 'B.S. in Computer Science',
            subtitle: 'University of Washington',
            meta: 'GPA 3.85 / 4.0',
            location: 'Seattle, WA',
            startDate: '2016',
            endDate: '2020',
            current: false,
            description: '',
            highlights: [],
            tags: [],
            url: '',
          },
        ],
      },
      {
        id: generateId(),
        kind: 'skills',
        title: 'Skills',
        visible: true,
        content: '',
        items: [
          {
            id: generateId(),
            title: 'Languages & Frameworks',
            subtitle: '',
            meta: '',
            location: '',
            startDate: '',
            endDate: '',
            current: false,
            description: '',
            highlights: [],
            tags: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
            url: '',
          },
        ],
      },
    ],
  };
}

export function createDefaultCV(title = 'Academic & Research CV'): ProfileDocument {
  const now = new Date().toISOString();

  return {
    id: generateId(),
    mode: 'cv',
    title,
    schemaVersion: SCHEMA_VERSION,
    createdAt: now,
    updatedAt: now,
    personal: {
      fullName: 'Dr. Maya Lin',
      headline: 'Research Scientist, Human-Computer Interaction',
      email: 'm.lin@example.edu',
      phone: '+1 (555) 890-4412',
      location: 'Boston, MA',
      website: 'mayalin.org',
      links: [
        { id: generateId(), label: 'ORCID', url: 'https://orcid.org/0000-0002-1825-0097' },
        { id: generateId(), label: 'Google Scholar', url: 'https://scholar.google.com' },
      ],
    },
    design: defaultDesign({ template: 'academic', fontFamily: 'serif', columns: 1, marginMm: 18 }),
    sections: [
      {
        id: generateId(),
        kind: 'summary',
        title: 'Research Statement',
        visible: true,
        content:
          'Investigating local-first software architectures, deterministic typography engines, and privacy-preserving personal knowledge systems.',
        items: [],
      },
      {
        id: generateId(),
        kind: 'education',
        title: 'Education',
        visible: true,
        content: '',
        items: [
          {
            id: generateId(),
            title: 'Ph.D. in Computer Science',
            subtitle: 'Massachusetts Institute of Technology',
            meta: 'Dissertation: Local-First Collaborative Interfaces',
            location: 'Cambridge, MA',
            startDate: '2018',
            endDate: '2023',
            current: false,
            description: '',
            highlights: [],
            tags: [],
            url: '',
          },
          {
            id: generateId(),
            title: 'B.S. in Electrical Engineering & Computer Science',
            subtitle: 'UC Berkeley',
            meta: 'Highest Honors',
            location: 'Berkeley, CA',
            startDate: '2014',
            endDate: '2018',
            current: false,
            description: '',
            highlights: [],
            tags: [],
            url: '',
          },
        ],
      },
      {
        id: generateId(),
        kind: 'experience',
        title: 'Academic & Industry Appointments',
        visible: true,
        content: '',
        items: [
          {
            id: generateId(),
            title: 'Postdoctoral Research Fellow',
            subtitle: 'Boston Systems Lab',
            meta: 'Research Appointment',
            location: 'Boston, MA',
            startDate: '2023-09',
            endDate: '',
            current: true,
            description: '',
            highlights: [
              'Co-authored 4 peer-reviewed papers on CRDT document synchronization and browser storage engines.',
              'Mentored 6 undergraduate researchers on accessible document tooling.',
            ],
            tags: [],
            url: '',
          },
        ],
      },
      {
        id: generateId(),
        kind: 'publications',
        title: 'Selected Publications',
        visible: true,
        content: '',
        items: [
          {
            id: generateId(),
            title: 'Deterministic Layout Pagination in Browser Print Engines',
            subtitle: 'M. Lin, R. Park',
            meta: 'ACM UIST Proceedings',
            location: '',
            startDate: '2024',
            endDate: '',
            current: false,
            description: 'Presents an exact CSS page-break model for multi-page academic CVs.',
            highlights: [],
            tags: [],
            url: 'https://doi.org/10.1145/0000000',
          },
        ],
      },
      {
        id: generateId(),
        kind: 'awards',
        title: 'Grants & Honors',
        visible: true,
        content: '',
        items: [
          {
            id: generateId(),
            title: 'Open Web Computing Fellowship',
            subtitle: 'Computing Research Foundation',
            meta: '$45,000 Research Grant',
            location: '',
            startDate: '2024',
            endDate: '',
            current: false,
            description: '',
            highlights: [],
            tags: [],
            url: '',
          },
        ],
      },
      {
        id: generateId(),
        kind: 'languages',
        title: 'Languages',
        visible: true,
        content: '',
        items: [
          {
            id: generateId(),
            title: 'English',
            subtitle: 'Native',
            meta: '',
            location: '',
            startDate: '',
            endDate: '',
            current: false,
            description: '',
            highlights: [],
            tags: [],
            url: '',
          },
        ],
      },
    ],
  };
}

export function createBlankDocument(mode: 'resume' | 'cv', title?: string): ProfileDocument {
  const now = new Date().toISOString();
  const defaultTitle = title?.trim() || (mode === 'resume' ? 'Untitled Resume' : 'Untitled CV');

  return {
    id: generateId(),
    mode,
    title: defaultTitle,
    schemaVersion: SCHEMA_VERSION,
    createdAt: now,
    updatedAt: now,
    personal: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      links: [],
    },
    design: defaultDesign({
      template: mode === 'cv' ? 'academic' : 'minimal',
      fontFamily: mode === 'cv' ? 'serif' : 'sans',
    }),
    sections: [
      createEmptySection('summary'),
      createEmptySection('experience'),
      createEmptySection('education'),
      createEmptySection('skills'),
    ],
  };
}
