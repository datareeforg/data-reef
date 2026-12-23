
export enum OnboardingRole {
  Monitor = 'Monitor',
  Stakeholder = 'Stakeholder',
  Admin = 'Admin',
  ESGAlignment = 'ESGAlignment',
}

export interface AccordionSection {
  title: string;
  content: string;
}

export interface Guide {
  title: string;
  intro: string;
  sections: AccordionSection[];
  conclusion: string;
}

export type Guides = {
  [key in OnboardingRole]: Guide;
};

export interface OnboardingSearchResult {
  role: OnboardingRole;
  sectionTitle: string;
  contentSnippet: string;
  matchType: 'Title' | 'Content';
}
