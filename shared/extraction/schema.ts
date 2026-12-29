import { z } from 'zod';
import {
  DIMENSION_KEYS,
  MAX_MESSAGE_LENGTH,
  MIN_MESSAGE_LENGTH,
} from './constants';

export const DimensionKeySchema = z.enum(DIMENSION_KEYS);
export const RawStatusSchema = z.enum(['Confirmed', 'Unclear', 'Missing']);
export const QuestionPrioritySchema = z.enum(['High', 'Medium', 'Low']);

export const AnalyzeRequestSchema = z.strictObject({
  message: z
    .string({ error: 'Client request message must be a string.' })
    .transform((val) => val.replace(/\r\n?/g, '\n').trim())
    .pipe(
      z
        .string()
        .min(MIN_MESSAGE_LENGTH, `Please enter at least ${MIN_MESSAGE_LENGTH} characters describing the project request.`)
        .max(MAX_MESSAGE_LENGTH, `Client request exceeds the maximum limit of ${MAX_MESSAGE_LENGTH.toLocaleString()} characters.`)
    ),
});

export const RawExtractedItemSchema = z.strictObject({
  dimension: DimensionKeySchema,
  description: z.string().trim().min(1).max(400),
  status: RawStatusSchema,
  quote: z.string().max(600),
  uncertaintyReason: z.string().trim().max(400).optional(),
});

export const RawVagueTermSchema = z.strictObject({
  term: z.string().trim().min(1).max(80),
  reason: z.string().trim().min(1).max(300),
  suggestedQuestion: z.string().trim().min(1).max(300),
});

export const RawClientQuestionSchema = z.strictObject({
  priority: QuestionPrioritySchema,
  dimension: DimensionKeySchema,
  question: z.string().trim().min(1).max(350),
  reason: z.string().trim().min(1).max(300),
});

export const RawDeliverableItemSchema = z.strictObject({
  text: z.string().trim().min(1).max(250),
});

export const RawBriefSchema = z.strictObject({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(1500),
  deliverables: z.string().trim().min(1).max(1500),
  features: z.string().trim().min(1).max(2000),
  requirements: z.string().trim().min(1).max(1800),
  timeline: z.string().trim().min(1).max(600),
  roles: z.string().trim().min(1).max(600),
  definitionOfDone: z.string().trim().min(1).max(1200),
});

export const RawExtractionSchema = z.strictObject({
  items: z.array(RawExtractedItemSchema).min(1).max(40),
  vagueTerms: z.array(RawVagueTermSchema).max(25),
  questions: z.array(RawClientQuestionSchema).max(15),
  deliverablesChecklist: z.array(RawDeliverableItemSchema).max(20),
  brief: RawBriefSchema,
});

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
export type RawExtraction = z.infer<typeof RawExtractionSchema>;
export type RawExtractedItem = z.infer<typeof RawExtractedItemSchema>;

/**
 * Standard JSON Schema supplied to the NVIDIA NIM system prompt.
 * Strict bounds and unknown-key stripping are enforced post-response by Zod.
 */
export const EXTRACTION_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    items: {
      type: 'array',
      description: 'Extracted findings across all 6 project scope dimensions.',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          dimension: {
            type: 'string',
            enum: [...DIMENSION_KEYS],
          },
          description: {
            type: 'string',
            description: 'Concise factual statement strictly grounded in the message, or what is missing.',
          },
          status: {
            type: 'string',
            enum: ['Confirmed', 'Unclear', 'Missing'],
          },
          quote: {
            type: 'string',
            description: 'Exact verbatim substring copied character-for-character from the client message. Use empty string ONLY when status is Missing.',
          },
          uncertaintyReason: {
            type: 'string',
            description: 'Short explanation when status is Unclear or Missing.',
          },
        },
        required: ['dimension', 'description', 'status', 'quote'],
      },
    },
    vagueTerms: {
      type: 'array',
      description: 'Subjective, unmeasurable, or ambiguous words/phrases appearing verbatim in the client message.',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          term: {
            type: 'string',
            description: 'Exact verbatim word or short phrase from the client message.',
          },
          reason: {
            type: 'string',
            description: 'Why this term is ambiguous for quoting or delivery.',
          },
          suggestedQuestion: {
            type: 'string',
            description: 'Concrete question to clarify this term with the client.',
          },
        },
        required: ['term', 'reason', 'suggestedQuestion'],
      },
    },
    questions: {
      type: 'array',
      description: 'Prioritized clarification questions for missing or unclear scope items.',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          priority: {
            type: 'string',
            enum: ['High', 'Medium', 'Low'],
          },
          dimension: {
            type: 'string',
            enum: [...DIMENSION_KEYS],
          },
          question: {
            type: 'string',
          },
          reason: {
            type: 'string',
          },
        },
        required: ['priority', 'dimension', 'question', 'reason'],
      },
    },
    deliverablesChecklist: {
      type: 'array',
      description: 'Actionable deliverables checklist items explicitly mentioned or needing confirmation.',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          text: { type: 'string' },
        },
        required: ['text'],
      },
    },
    brief: {
      type: 'object',
      additionalProperties: false,
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
        deliverables: { type: 'string' },
        features: { type: 'string' },
        requirements: { type: 'string' },
        timeline: { type: 'string' },
        roles: { type: 'string' },
        definitionOfDone: { type: 'string' },
      },
      required: [
        'title',
        'description',
        'deliverables',
        'features',
        'requirements',
        'timeline',
        'roles',
        'definitionOfDone',
      ],
    },
  },
  required: ['items', 'vagueTerms', 'questions', 'deliverablesChecklist', 'brief'],
} as const;
