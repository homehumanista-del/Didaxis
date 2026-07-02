export type ArticleType = 'theoretical_methodological' | 'opinion_data' | 'social_study';

export type ArticleStatus = 'draft' | 'under_review' | 'accepted' | 'rejected';

export interface Article {
  id: string;
  title: string;
  authors: string[];
  abstract: string;
  content: string;
  category: string; // One of the 6 macro categories
  type: ArticleType;
  epistemology: string; // Epistemological backing / framework
  methodology: string;  // Methodology used
  citations: string[];   // Array of Article IDs that this article cites
  citedByCount: number;
  status: ArticleStatus;
  createdAt: string;
  updatedAt: string;
  views: number;
  downloads: number;
  altmetricScore: number;
}

export interface PeerReview {
  id: string;
  articleId: string;
  reviewerName: string;
  reviewerInstitution: string;
  originalityScore: number; // 1-5
  rigorScore: number;       // 1-5
  methodologyScore: number; // 1-5
  dataValidityScore: number; // 1-5
  comments: string;
  recommendation: 'accept' | 'revisions' | 'reject';
  createdAt: string;
}

export interface ForumThread {
  id: string;
  category: string; // One of the 6 macro categories
  title: string;
  author: string;
  content: string;
  createdAt: string;
  repliesCount: number;
  likes: number;
  likedBy?: string[]; // Array of session/user identifiers
}

export interface ForumReply {
  id: string;
  threadId: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface AcademicEvent {
  id: string;
  title: string;
  organizer: string;
  description: string;
  date: string;
  location: string;
  category: string;
  attendeesCount: number;
  attendees: string[]; // List of user emails/names registered
  createdAt: string;
}

export interface CollabSession {
  articleId: string;
  content: string;
  activeWriters: {
    id: string;
    name: string;
    activeAt: string;
    section?: string;
  }[];
  comments: {
    id: string;
    author: string;
    text: string;
    createdAt: string;
    section: 'abstract' | 'introduction' | 'methodology' | 'epistemology' | 'findings' | 'conclusions';
  }[];
  lastSaved: string;
}

export interface Donation {
  id: string;
  donorName: string;
  email: string;
  amount: number;
  currency: string;
  tier: string;
  method: string;
  message?: string;
  createdAt: string;
}

export interface CommunityApplication {
  id: string;
  name: string;
  email: string;
  affiliation: string;
  degree: string;
  role: 'reviewer' | 'communicator' | 'donor' | 'volunteer';
  interestArea: string;
  motivation: string;
  orcid?: string;
  links?: string;
  skills?: string[];
  createdAt: string;
  status: 'pending' | 'accepted' | 'under_review';
}

export interface Alliance {
  id: string;
  organizationName: string;
  type: 'think_tank' | 'public_institution' | 'private_institution' | 'independent_collective';
  description: string;
  contactName: string;
  contactEmail: string;
  websiteUrl?: string;
  collaborationFocus: string;
  status: 'pending' | 'active' | 'completed';
  createdAt: string;
  proposedProjects?: string[];
}

export const MACRO_CATEGORIES = [
  "Epistemología y Metodología de la Ciencia",
  "Sociología y Fenómenos Sociales Contemporáneos",
  "Economía Política y Desarrollo Sostenible",
  "Ciencia Cognitiva y Comportamiento Humano",
  "Tecnología, Ética y Sociedad",
  "Educación, Pedagogía y Políticas Públicas"
] as const;
