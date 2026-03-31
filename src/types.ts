export type CaseModel = {
  id: string;
  caseNumber: number;
  name?: string;
  preopAvailable: boolean;
  postopAvailable: boolean;
  outcome: boolean;
};

export type EncryptedPayload = { ciphertext: string; iv: string; salt: string };

export type VisibleCase = {
  id: string;
  caseNumber: number;
  name?: string;
  preopAvailable: boolean;
  postopAvailable: boolean;
};

export type Payload = {
  title?: string;
  cases: VisibleCase[];
  encrypted: EncryptedPayload;
};

export type DecryptedOutcomes = Record<string, { outcome: boolean }>;
export type ParticipantEntry = { preopGuess?: number; postopGuess?: number };
export type ParticipantState = {
  entries: Record<string, ParticipantEntry>;
};
