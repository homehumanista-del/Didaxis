import { Article, PeerReview, ForumThread, ForumReply, AcademicEvent, CollabSession, Donation, CommunityApplication, Alliance } from "../types";

export async function fetchArticles(filters?: { category?: string; type?: string; status?: string; query?: string }): Promise<Article[]> {
  const params = new URLSearchParams();
  if (filters?.category) params.append("category", filters.category);
  if (filters?.type) params.append("type", filters.type);
  if (filters?.status) params.append("status", filters.status);
  if (filters?.query) params.append("query", filters.query);

  const res = await fetch(`/api/articles?${params.toString()}`);
  if (!res.ok) throw new Error("Error fetching articles");
  return res.json();
}

export async function fetchArticleById(id: string): Promise<Article> {
  const res = await fetch(`/api/articles/${id}`);
  if (!res.ok) throw new Error("Error fetching article details");
  return res.json();
}

export async function createArticle(payload: Partial<Article>): Promise<Article> {
  const res = await fetch("/api/articles", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error creating article");
  return res.json();
}

export async function updateArticle(id: string, payload: Partial<Article>): Promise<Article> {
  const res = await fetch(`/api/articles/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error updating article");
  return res.json();
}

export async function downloadArticle(id: string): Promise<{ success: boolean; downloads: number; altmetricScore: number }> {
  const res = await fetch(`/api/articles/${id}/download`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Error downloading article");
  return res.json();
}

export async function fetchArticleReviews(id: string): Promise<PeerReview[]> {
  const res = await fetch(`/api/articles/${id}/reviews`);
  if (!res.ok) throw new Error("Error fetching peer reviews");
  return res.json();
}

export async function submitPeerReview(articleId: string, payload: Partial<PeerReview>): Promise<PeerReview> {
  const res = await fetch(`/api/articles/${articleId}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error submitting peer review");
  return res.json();
}

export async function fetchForumThreads(category: string): Promise<ForumThread[]> {
  const res = await fetch(`/api/forums/${encodeURIComponent(category)}`);
  if (!res.ok) throw new Error("Error fetching forum threads");
  return res.json();
}

export async function createForumThread(category: string, payload: { title: string; author: string; content: string }): Promise<ForumThread> {
  const res = await fetch(`/api/forums/${encodeURIComponent(category)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error creating forum thread");
  return res.json();
}

export async function fetchThreadReplies(threadId: string): Promise<ForumReply[]> {
  const res = await fetch(`/api/forums/threads/${threadId}/replies`);
  if (!res.ok) throw new Error("Error fetching thread replies");
  return res.json();
}

export async function submitThreadReply(threadId: string, payload: { author: string; content: string }): Promise<ForumReply> {
  const res = await fetch(`/api/forums/threads/${threadId}/replies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error submitting reply");
  return res.json();
}

export async function toggleThreadLike(threadId: string, userIdentifier: string): Promise<{ likes: number; liked: boolean }> {
  const res = await fetch(`/api/forums/threads/${threadId}/like`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userIdentifier }),
  });
  if (!res.ok) throw new Error("Error toggling like");
  return res.json();
}

export async function fetchEvents(): Promise<AcademicEvent[]> {
  const res = await fetch("/api/events");
  if (!res.ok) throw new Error("Error fetching academic events");
  return res.json();
}

export async function createEvent(payload: Partial<AcademicEvent>): Promise<AcademicEvent> {
  const res = await fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error creating scientific event");
  return res.json();
}

export async function registerForEvent(eventId: string, participantEmail: string): Promise<{ success: boolean; attendeesCount: number; eventTitle: string }> {
  const res = await fetch(`/api/events/${eventId}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ participantEmail }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Error registering for event");
  }
  return res.json();
}

export async function fetchCollabSession(articleId: string): Promise<CollabSession> {
  const res = await fetch(`/api/collab/${articleId}`);
  if (!res.ok) throw new Error("Error fetching collab session");
  return res.json();
}

export async function syncCollabSession(
  articleId: string,
  payload: { userId: string; name: string; content?: string; currentSection?: string }
): Promise<CollabSession> {
  const res = await fetch(`/api/collab/${articleId}/sync`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error synchronizing collaborative session");
  return res.json();
}

export async function submitCollabComment(
  articleId: string,
  payload: { author: string; text: string; section: string }
): Promise<any> {
  const res = await fetch(`/api/collab/${articleId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error submitting annotation");
  return res.json();
}

export async function fetchImpactMetrics(): Promise<any> {
  const res = await fetch("/api/metrics");
  if (!res.ok) throw new Error("Error fetching impact metrics");
  return res.json();
}

export async function fetchDonations(): Promise<Donation[]> {
  const res = await fetch("/api/donations");
  if (!res.ok) throw new Error("Error fetching donations");
  return res.json();
}

export async function submitDonation(payload: Partial<Donation>): Promise<Donation> {
  const res = await fetch("/api/donate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error submitting donation");
  return res.json();
}

export async function fetchApplications(): Promise<CommunityApplication[]> {
  const res = await fetch("/api/applications");
  if (!res.ok) throw new Error("Error fetching community applications");
  return res.json();
}

export async function submitApplication(payload: Partial<CommunityApplication>): Promise<CommunityApplication> {
  const res = await fetch("/api/apply", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error submitting application");
  return res.json();
}

export async function fetchAlliances(): Promise<Alliance[]> {
  const res = await fetch("/api/alliances");
  if (!res.ok) throw new Error("Error fetching alliances");
  return res.json();
}

export async function submitAlliance(payload: Partial<Alliance>): Promise<Alliance> {
  const res = await fetch("/api/alliances", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error proposing alliance");
  return res.json();
}

export async function proposeAllianceProject(allianceId: string, projectTitle: string): Promise<Alliance> {
  const res = await fetch(`/api/alliances/${allianceId}/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ projectTitle }),
  });
  if (!res.ok) throw new Error("Error proposing project for alliance");
  return res.json();
}

