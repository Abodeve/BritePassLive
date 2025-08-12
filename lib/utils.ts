interface Domain {
  name: string;
  key: string;
  industry?: string;
}

export const parseDomain = (domainStr?: string): string => {
  if (!domainStr) return '';
  
  try {
    const parsed = JSON.parse(domainStr);
    return parsed.name || parsed || domainStr;
  } catch (e) {
    return domainStr;
  }
};

export const getDomainName = (domainStr?: string): string => {
  return parseDomain(domainStr);
};