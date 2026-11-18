export type PostApplicationBody = {
  companyId: string;
  role: string;
  jobUrl: string;
  jobType: string;
  salary: number;
  status: string;
  source: string;
  followUpAt: string;
  notes: string;
};

export type PatchApplicationParams = {
  id: string;
};

export type PatchApplicationBody = {
  companyId?: string;
  role?: string;
  jobUrl?: string;
  jobType?: string;
  salary?: number;
  status?: string;
  source?: string;
  followUpAt?: string;
  notes?: string;
};
