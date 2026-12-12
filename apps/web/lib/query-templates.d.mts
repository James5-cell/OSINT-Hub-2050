export function queryDomain(domain: string): string | null;
export function buildQueryTemplates(subject: string, context?: string, domain?: string, intent?: string): {id: string; query: string}[];
