export interface SearchableProject {
  id: string;
  category: string;
  shortTitle: string;
  title: string;
  entity: string;
  description: string;
  highlights: string[];
}

export interface SearchableTech {
  name: string;
  category: string;
  level: string;
  description: string;
}

export interface SearchableFaq {
  id: string | number;
  category: string;
  question: string;
  answer: string;
}

export interface ContactFormInput {
  fullName: string;
  email: string;
  organization: string;
  service: string;
  message: string;
}

export interface ContactFormErrors {
  fullName?: string;
  email?: string;
  organization?: string;
  message?: string;
}

export function normalizeText(value: string): string {
  return String(value || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(value: string): string[] {
  return normalizeText(value)
    .split(" ")
    .filter((token) => token.length > 1);
}

export function filterProjects<T extends SearchableProject>(
  projects: T[],
  category: string,
  query = ""
): T[] {
  const q = normalizeText(query);
  return projects.filter((project) => {
    const matchesCat = category === "All" || project.category === category;
    if (!matchesCat) return false;
    if (!q) return true;
    const haystack = normalizeText(
      `${project.shortTitle} ${project.title} ${project.entity} ${project.description} ${project.highlights.join(" ")}`
    );
    return haystack.includes(q);
  });
}

export function filterTechnologies<T extends SearchableTech>(
  technologies: T[],
  category: string,
  query = ""
): T[] {
  const q = normalizeText(query);
  return technologies.filter((tech) => {
    const matchesCat = category === "All" || tech.category === category;
    if (!matchesCat) return false;
    if (!q) return true;
    const haystack = normalizeText(`${tech.name} ${tech.category} ${tech.level} ${tech.description}`);
    return haystack.includes(q);
  });
}

export function scoreFaqMatch(query: string, item: SearchableFaq): number {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return 1;
  const qNorm = normalizeText(item.question);
  const aNorm = normalizeText(item.answer);
  const cNorm = normalizeText(item.category);

  let score = 0;
  if (qNorm === normalizedQuery) score += 300;
  else if (qNorm.includes(normalizedQuery)) score += 180 + normalizedQuery.length;
  else if (aNorm.includes(normalizedQuery)) score += 90 + normalizedQuery.length;

  const tokens = tokenize(normalizedQuery);
  for (const token of tokens) {
    if (qNorm.includes(token)) score += 32;
    if (cNorm.includes(token)) score += 20;
    if (aNorm.includes(token)) score += 12;
  }
  return score;
}

export function searchFaqKnowledge<T extends SearchableFaq>(
  items: T[],
  query: string,
  category = "All"
): T[] {
  const byCategory = items.filter((item) => category === "All" || item.category === category);
  const trimmed = normalizeText(query);
  if (!trimmed) return byCategory;

  return byCategory
    .map((item) => ({ item, score: scoreFaqMatch(trimmed, item) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email: string): boolean {
  return EMAIL_REGEX.test(String(email || "").trim());
}

export function validateContactForm(input: ContactFormInput): {
  valid: boolean;
  errors: ContactFormErrors;
} {
  const errors: ContactFormErrors = {};
  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }
  if (!validateEmail(input.email)) {
    errors.email = "Please enter a valid business email address.";
  }
  if (!input.organization || input.organization.trim().length < 2) {
    errors.organization = "Please provide your company or entity name.";
  }
  if (!input.message || input.message.trim().length < 12) {
    errors.message = "Please describe your spatial project scope (minimum 12 characters).";
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
