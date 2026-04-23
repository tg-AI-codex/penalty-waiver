import type { CitationStatus } from '@/db/schema';

/**
 * Allowed transitions for a California traffic citation case.
 *
 * The graph is deliberately permissive so the operator (the user)
 * can reflect real-world clerk/court decisions without fighting the
 * tool, but each edge corresponds to a known procedural path:
 *
 *   CVC § 40902        — Trial by Written Declaration (TBD)
 *   CVC § 40902(d)     — Trial de novo after TBD
 *   CCR Rule 4.103     — Traffic school eligibility
 *   CCP § 904.1        — Appeal to appellate division
 */
export const STATUS_TRANSITIONS: Record<CitationStatus, CitationStatus[]> = {
  draft: ['info_complete', 'closed'],
  info_complete: ['appeal_generated', 'draft', 'closed'],
  appeal_generated: ['submitted_tbd', 'submitted_arraignment', 'info_complete', 'closed'],
  submitted_tbd: ['pending_court_response', 'closed'],
  submitted_arraignment: ['hearing_scheduled', 'pending_court_response', 'closed'],
  pending_court_response: [
    'hearing_scheduled',
    'dismissed',
    'reduced',
    'traffic_school_granted',
    'guilty_upheld',
  ],
  hearing_scheduled: ['dismissed', 'reduced', 'traffic_school_granted', 'guilty_upheld'],
  trial_de_novo_requested: ['hearing_scheduled', 'closed'],
  dismissed: ['closed'],
  reduced: ['closed'],
  traffic_school_granted: ['closed'],
  guilty_upheld: ['trial_de_novo_requested', 'appealed_to_appellate', 'closed'],
  appealed_to_appellate: ['dismissed', 'guilty_upheld', 'closed'],
  closed: [],
};

export const STATUS_ORDER: CitationStatus[] = [
  'draft',
  'info_complete',
  'appeal_generated',
  'submitted_tbd',
  'submitted_arraignment',
  'pending_court_response',
  'hearing_scheduled',
  'trial_de_novo_requested',
  'dismissed',
  'reduced',
  'traffic_school_granted',
  'guilty_upheld',
  'appealed_to_appellate',
  'closed',
];

/** Stable tone tag so the UI can map to semantic color without knowing rules. */
export type StatusTone = 'neutral' | 'in_progress' | 'won' | 'lost' | 'closed';

export const STATUS_TONE: Record<CitationStatus, StatusTone> = {
  draft: 'neutral',
  info_complete: 'neutral',
  appeal_generated: 'neutral',
  submitted_tbd: 'in_progress',
  submitted_arraignment: 'in_progress',
  pending_court_response: 'in_progress',
  hearing_scheduled: 'in_progress',
  trial_de_novo_requested: 'in_progress',
  dismissed: 'won',
  reduced: 'won',
  traffic_school_granted: 'won',
  guilty_upheld: 'lost',
  appealed_to_appellate: 'in_progress',
  closed: 'closed',
};

export function canTransition(from: CitationStatus, to: CitationStatus): boolean {
  return STATUS_TRANSITIONS[from].includes(to);
}

export function nextStatusOptions(from: CitationStatus): CitationStatus[] {
  return STATUS_TRANSITIONS[from];
}
