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

export function getCachedRepos(): GitHubRepoInfo[] {
  try {
    const raw = localStorage.getItem(REPOS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function fetchGitHubRepos(username = GITHUB_USERNAME): Promise<GitHubRepoInfo[]> {
  const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=30`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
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
    if (!force && Date.now() - lastCheck < 5 * 60 * 1000) {
      return null;
    }
    localStorage.setItem(LAST_CHECK_KEY, String(Date.now()));
  } catch {
    // ignore
  }

  const res = await fetch(
    `https://api.github.com/repos/${GITHUB_USERNAME}/${GITHUB_REPO}/commits/main`,
    { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' }
  );
  if (!res.ok) return null;

  const json = await res.json();
  const latestSha: string = json.sha;
  if (!latestSha) return null;

  const installedSha = getInstalledCommitSha();
  if (!installedSha) {
    // First-time baseline: record current HEAD SHA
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
