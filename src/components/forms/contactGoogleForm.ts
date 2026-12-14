// Mirrors the "Maa Yashoda – General Enquiry" Google Form (created in the
// Shivantra Solutions account). Both the contact page AND the become-a-donor
// page submit into this one form, so every website enquiry lands in the same
// Responses tab / linked Sheet. The "Source" question records which page an
// entry came from.
//
// This form has 3 pages (an intro page with no fields, a "Basic
// Information" page, and a final "Consent" page). See googleFormSubmit.ts
// for why the page count matters even though every answer is sent as a flat
// entry.* param regardless of which page it's actually on. If a section is
// ever added to/removed from the form, update GENERAL_TOTAL_PAGES.
import { submitGoogleForm, type GoogleFormEntry } from "./googleFormSubmit";

const GENERAL_FORM_ID = "1FAIpQLSfJnBWs_Z9RV926xLTQiXDPoYo4uCbFP0X51CulaUcylqYqwg";
const GENERAL_TOTAL_PAGES = 3;

const ENTRY = {
  fullName: "entry.619327651",
  mobile: "entry.1285883306",
  email: "entry.1758982342",
  org: "entry.1714665386",
  category: "entry.311537686",
  message: "entry.1704978867",
  contactMethod: "entry.573101920",
  source: "entry.1637286676",
  city: "entry.1960382353",
  state: "entry.1190782381",
  describeYou: "entry.751689234",
  consentGeneral: "entry.50766503", // required in the Google Form
  consentVoluntary: "entry.121846596", // donor-only
};

// Values written to the "Source" column of the linked Sheet.
export const SOURCE = {
  contact: "Contact Page",
  donor: "Become a Donor Page",
} as const;

// "Enquiry Category" dropdown option used for donor submissions. Must match
// the Google Form option text exactly.
const DONOR_CATEGORY = "Become a Milk Donor";

// Canonical English option text the Google Form expects. This matches
// t.contact.categories (English) exactly, so no index-based remapping is
// needed for category — only contactMethod needs it (site's "Email Address"
// label vs. the Form's "Email" choice).
export const CONTACT_METHOD_CANONICAL = ["Phone", "WhatsApp", "Email"] as const;

// Canonical English text for the donor "Which best describes you?" answer,
// independent of the site's active display language.
export const DONOR_INTEREST_CANONICAL = [
  "I would like to learn more about milk donation",
  "I am interested in becoming a potential milk donor",
  "I would like guidance through the process",
  "Other",
] as const;

function push(entries: GoogleFormEntry[], entryId: string, value: string | undefined): void {
  if (value) entries.push({ entryId, value });
}

export interface ContactGoogleFormSubmission {
  fullName: string;
  mobile: string;
  email: string;
  org: string;
  category: string;
  message: string;
  /** Index into CONTACT_METHOD_CANONICAL, or -1 if not selected. */
  contactMethodIndex: number;
}

export function submitContactEnquiryToGoogleForm(data: ContactGoogleFormSubmission): void {
  const entries: GoogleFormEntry[] = [];
  push(entries, ENTRY.source, SOURCE.contact);
  push(entries, ENTRY.fullName, data.fullName);
  push(entries, ENTRY.mobile, data.mobile);
  push(entries, ENTRY.email, data.email);
  push(entries, ENTRY.org, data.org);
  push(entries, ENTRY.category, data.category);
  push(entries, ENTRY.message, data.message);
  push(entries, ENTRY.contactMethod, CONTACT_METHOD_CANONICAL[data.contactMethodIndex]);
  push(entries, ENTRY.consentGeneral, "I agree");

  submitGoogleForm(GENERAL_FORM_ID, entries, GENERAL_TOTAL_PAGES);
}

export interface DonorGoogleFormSubmission {
  fullName: string;
  mobile: string;
  email: string;
  city: string;
  state: string;
  /** Index into DONOR_INTEREST_CANONICAL, or -1 if not selected. */
  interestIndex: number;
  /** Index into CONTACT_METHOD_CANONICAL, or -1 if not selected. */
  contactMethodIndex: number;
  message: string;
}

export function submitDonorInterestToGoogleForm(data: DonorGoogleFormSubmission): void {
  const entries: GoogleFormEntry[] = [];
  push(entries, ENTRY.source, SOURCE.donor);
  push(entries, ENTRY.category, DONOR_CATEGORY);
  push(entries, ENTRY.fullName, data.fullName);
  push(entries, ENTRY.mobile, data.mobile);
  push(entries, ENTRY.email, data.email);
  push(entries, ENTRY.city, data.city);
  push(entries, ENTRY.state, data.state);
  push(entries, ENTRY.describeYou, DONOR_INTEREST_CANONICAL[data.interestIndex]);
  push(entries, ENTRY.message, data.message);
  push(entries, ENTRY.contactMethod, CONTACT_METHOD_CANONICAL[data.contactMethodIndex]);
  // The donor page asks for both consents and won't submit without them.
  push(entries, ENTRY.consentGeneral, "I agree");
  push(entries, ENTRY.consentVoluntary, "I agree");

  submitGoogleForm(GENERAL_FORM_ID, entries, GENERAL_TOTAL_PAGES);
}
