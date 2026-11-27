export type PostApplicationBody = {
  companyId: string;
  role: string;
  jobUrl?: string | null;
  jobType: string;
  workMode?: string | null;
  salary?: number | null;
  status: string;
  source?: string | null;
  followUpAt?: string | null;
  notes?: string | null;
};

export type PatchApplicationParams = {
  id: string;
};

export type PatchApplicationBody = {
  companyId?: string;
  role?: string;
  jobUrl?: string;
  jobType?: string;
  workMode?: string;
  salary?: number;
  status?: string;
  source?: string;
  followUpAt?: string;
  notes?: string;
};

export type DeleteApplicationParams = {
  id: string;
};
