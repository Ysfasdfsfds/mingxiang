export type CalmResponse = 'yes' | 'no' | 'skip';

export type CalmResponseRecord = {
  sessionRunId: string;
  response: CalmResponse;
  respondedAt: string;
};
