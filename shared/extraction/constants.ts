export const MAX_MESSAGE_LENGTH = 12_000;
export const MIN_MESSAGE_LENGTH = 10;
export const MAX_REQUEST_BODY_BYTES = 64_000;

export const NVIDIA_NIM_ENDPOINT = 'https://integrate.api.nvidia.com/v1/chat/completions';
export const NVIDIA_MODEL = 'nvidia/nemotron-3.5-lightning-30b-a3b';
export const UPSTREAM_TIMEOUT_MS = 60_000;
export const MAX_RETRY_ATTEMPTS = 2;

export const DIMENSION_KEYS = [
  'deliverables',
  'features',
  'requirements',
  'dates',
  'roles',
  'definitionOfDone',
] as const;

export type SharedDimensionKey = (typeof DIMENSION_KEYS)[number];
