import industrySkills from '../data/industry-skills.json';

export interface DomainData {
  name: string;
  key: string;
  industry?: string;
  skills?: string[];
}

export const getDomainSkills = (domain: string | DomainData): string[] => {
  try {
    console.log('[getDomainSkills] Input domain:', domain);

    const domainData: DomainData = typeof domain === 'string' ? JSON.parse(domain) : domain;
    console.log('[getDomainSkills] Parsed domain:', domainData);

    const { name, industry } = domainData;

    if (!name || !industry) {
      console.warn('[getDomainSkills] Missing name or industry in domainData');
      return [];
    }

    const industryDomains = industrySkills[industry as keyof typeof industrySkills];
    if (!industryDomains) {
      console.warn(`[getDomainSkills] No domains found for industry: ${industry}`);
      return [];
    }

    const domainEntry = industryDomains[name];
    if (domainEntry && domainEntry.skills) {
      console.log(`[getDomainSkills] Found skills for ${name} in ${industry}`);
      return domainEntry.skills;
    }

    // fallback: match by domain name
    const matched = Object.values(industryDomains).find(
      (entry: any) => entry.name === name
    );
    if (matched?.skills) {
      return matched.skills;
    }

    console.warn(`[getDomainSkills] No matching domain found for ${name} in ${industry}`);
    return [];
  } catch (error) {
    console.error('[getDomainSkills] Error:', error);
    return [];
  }
};

export const getIndustryDomains = (industry: string): DomainData[] => {
  const domains = industrySkills[industry as keyof typeof industrySkills];
  if (!domains) {
    console.warn(`[getIndustryDomains] No data for industry: ${industry}`);
    return [];
  }

  return Object.values(domains).map((domain: any) => ({
    name: domain.name,
    key: domain.key,
    industry,
    skills: domain.skills
  }));
};

export const getAllIndustries = (): string[] => {
  return Object.keys(industrySkills);
};

export const migrateLegacyDomain = (oldDomain: string): DomainData => {
  try {
    const parsed = JSON.parse(oldDomain);
    if (parsed.name && parsed.key) {
      return parsed;
    }
  } catch {
    // ignore parse errors and fallback to search
  }

  for (const [industry, domains] of Object.entries(industrySkills)) {
    for (const domain of Object.values(domains)) {
      if (
        domain.name === oldDomain ||
        domain.key === oldDomain
      ) {
        return {
          name: domain.name,
          key: domain.key,
          industry,
          skills: domain.skills
        };
      }
    }
  }

  return {
    name: oldDomain,
    key: oldDomain,
    industry: 'Other',
    skills: []
  };
};