export const GITHUB_USERNAME = 'Shahinrezasifat2026';
export const GITHUB_REPO = 'my-home-in-chrome';

export interface GitHubRepoInfo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  private: boolean;
}

export interface ExtensionUpdateInfo {
  hasUpdate: boolean;
  latestSha: string;
  shortSha: string;
  commitMessage: string;
  commitDate: string;
  commitUrl: string;
  zipUrl: string;
}

const REPOS_CACHE_KEY = 'supermark_gh_repos_v1';
const INSTALLED_SHA_KEY = 'supermark_installed_commit_sha_v1';
const LAST_CHECK_KEY = 'supermark_last_update_check_v1';
const GH_TOKEN_KEY = 'supermark_gh_token_v1';

const SEED_REPOS: GitHubRepoInfo[] = [
  {
    id: 1490192928,
    name: 'my-home-in-chrome',
    full_name: 'Shahinrezasifat2026/my-home-in-chrome',
    description:
      'My Home in Chrome (My Bookmark) — Modern Chrome New Tab replacement with visual bookmark manager, live weather atmosphere, 40+ search engines, Google apps launcher, and local privacy lock.',
    html_url: 'https://github.com/Shahinrezasifat2026/my-home-in-chrome',
    language: 'TypeScript',
    stargazers_count: 0,
    updated_at: '2026-12-09T17:02:34Z',
    private: false,
  },
  {
    id: 1489000001,
    name: 'smart-identity',
    full_name: 'Shahinrezasifat2026/smart-identity',
    description: null,
    html_url: 'https://github.com/Shahinrezasifat2026/smart-identity',
    language: 'TypeScript',
    stargazers_count: 0,
    updated_at: '2026-12-08T04:14:54Z',
    private: false,
  },
  {
    id: 1488000001,
    name: 'Shahinrezasifat2026',
    full_name: 'Shahinrezasifat2026/Shahinrezasifat2026',
    description:
      'Shahin Reza Sifat (শাহিন রেজা সিফাত) — Laravel & Flutter Developer, SaaS & Business App Builder (PharmaPath, Tally Book, ProfitPal) & Creative Producer from Gazipur, Bangladesh.',
    html_url: 'https://github.com/Shahinrezasifat2026/Shahinrezasifat2026',
    language: 'TypeScript',
    stargazers_count: 0,
    updated_at: '2026-12-05T18:13:26Z',
    private: false,
  },
];

export function getSavedGitHubToken(): string {
  try {
    return localStorage.getItem(GH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function saveGitHubToken(token: string): void {
  try {
    const trimmed = token.trim();
    if (trimmed) localStorage.setItem(GH_TOKEN_KEY, trimmed);
    else localStorage.removeItem(GH_TOKEN_KEY);
  } catch {
    // ignore
  }
}

function buildHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  const token = getSavedGitHubToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function getCachedRepos(): GitHubRepoInfo[] {
  try {
    const raw = localStorage.getItem(REPOS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return SEED_REPOS;
}

export async function fetchGitHubRepos(username = GITHUB_USERNAME): Promise<GitHubRepoInfo[]> {
  const token = getSavedGitHubToken();
  const endpoint = token
    ? 'https://api.github.com/user/repos?sort=updated&per_page=30'
    : `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=30`;

  const res = await fetch(endpoint, { headers: buildHeaders() });
  if (res.status === 403) {
    throw new Error('GitHub API rate limit exceeded (showing cached projects)');
  }
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status}`);
  }
  const data = (await res.json()) as GitHubRepoInfo[];
  try {
    localStorage.setItem(REPOS_CACHE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
  return data;
}

export function getInstalledCommitSha(): string | null {
  try {
    return localStorage.getItem(INSTALLED_SHA_KEY);
  } catch {
    return null;
  }
}

export function setInstalledCommitSha(sha: string): void {
  try {
    localStorage.setItem(INSTALLED_SHA_KEY, sha);
  } catch {
    // ignore
  }
}

export async function checkForExtensionUpdate(force = false): Promise<ExtensionUpdateInfo | null> {
  try {
    const lastCheck = Number(localStorage.getItem(LAST_CHECK_KEY) || '0');
    if (!force && Date.now() - lastCheck < 15 * 60 * 1000) {
      return null;
    }
    localStorage.setItem(LAST_CHECK_KEY, String(Date.now()));
  } catch {
    // ignore
  }

  const res = await fetch(
    `https://api.github.com/repos/${GITHUB_USERNAME}/${GITHUB_REPO}/commits/main`,
    { headers: buildHeaders(), cache: 'no-store' }
  );
  if (!res.ok) return null;

  const json = await res.json();
  const latestSha: string = json.sha;
  if (!latestSha) return null;

  const installedSha = getInstalledCommitSha();
  if (!installedSha) {
    setInstalledCommitSha(latestSha);
    return {
      hasUpdate: false,
      latestSha,
      shortSha: latestSha.slice(0, 7),
      commitMessage: json.commit?.message || 'Latest commit',
      commitDate: json.commit?.author?.date || '',
      commitUrl: json.html_url || `https://github.com/${GITHUB_USERNAME}/${GITHUB_REPO}`,
      zipUrl: `https://github.com/${GITHUB_USERNAME}/${GITHUB_REPO}/archive/refs/heads/main.zip`,
    };
  }

  return {
    hasUpdate: latestSha !== installedSha,
    latestSha,
    shortSha: latestSha.slice(0, 7),
    commitMessage: json.commit?.message || 'New update available',
    commitDate: json.commit?.author?.date || '',
    commitUrl: json.html_url || `https://github.com/${GITHUB_USERNAME}/${GITHUB_REPO}`,
    zipUrl: `https://github.com/${GITHUB_USERNAME}/${GITHUB_REPO}/archive/refs/heads/main.zip`,
  };
}
