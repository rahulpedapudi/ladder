export type PostCompanyBody = {
  name: string;
  website: string;
  industry: string;
  location: string;
};

export type PatchCompanyBody = {
  name?: string;
  website?: string;
  industry?: string;
  location?: string;
};
