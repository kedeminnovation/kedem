export type ContactInquiryStatusValue = "NEW" | "CONTACTED" | "CLOSED";

export type ContactInquiryView = {
  id: string;
  customerNumber: string;
  name: string;
  contactEmail: string | null;
  address: string;
  projectDescription: string;
  status: ContactInquiryStatusValue;
  createdAt: string;
};

export const contactInquiryStatusLabels: Record<ContactInquiryStatusValue, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  CLOSED: "Closed",
};
