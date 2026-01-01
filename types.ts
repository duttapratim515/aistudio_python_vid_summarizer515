
export interface CodeSnippet {
  timestamp: string;
  code: string;
  explanation: string;
}

export interface Guide {
  title: string;
  snippets: CodeSnippet[];
}

export enum AppStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}
