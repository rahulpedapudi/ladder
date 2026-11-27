export type ContactQueryFilter = {
  companyId?: string;
};

export type AddContactRequest = {
  companyId: string;
  name: string;
  designation?: string;
  email?: string;
  linkedInUrl?: string;
  notes?: string;
};

export type UpdateContactRequest = Partial<AddContactRequest> & {
  id: string;
};
