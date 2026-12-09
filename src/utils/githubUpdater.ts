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
  latestVersion: string;
  latestSha: string;
  shortSha: string;
  commitMessage: string;
  commitDate: string;
  commitUrl: string;
  zipUrl: string;
  assetName: string;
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

function getCurrentManifestVersion(): string {
  try {
    if (typeof chrome !== 'undefined' && chrome.runtime?.getManifest) {
      return chrome.runtime.getManifest().version || '1.0.0';
    }
  } catch {
    // ignore
  }
  return '1.0.0';
}

function isNewerSemver(remote: string, local: string): boolean {
  const r = remote.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const l = local.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(r.length, l.length); i++) {
    const rv = r[i] ?? 0;
    const lv = l[i] ?? 0;
    if (rv > lv) return true;
    if (rv < lv) return false;
  }
  return false;
}

export async function checkForExtensionUpdate(_force = false): Promise<ExtensionUpdateInfo | null> {
  const currentVersion = getCurrentManifestVersion();

  // 1. Instant, zero-rate-limit check via raw.githubusercontent.com (works even on light/slow internet)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const rawRes = await fetch(
      `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${GITHUB_REPO}/main/public/manifest.json?t=${Date.now()}`,
      { cache: 'no-store', signal: controller.signal }
    );
    clearTimeout(timer);

    if (rawRes.ok) {
      const rawManifest = await rawRes.json();
      const remoteVersion: string = rawManifest?.version || '';
      if (remoteVersion && isNewerSemver(remoteVersion, currentVersion)) {
        const tag = `v${remoteVersion.replace(/^v/i, '')}`;
        let zipUrl = `https://github.com/${GITHUB_USERNAME}/${GITHUB_REPO}/releases/download/${tag}/${GITHUB_REPO}-${tag}.zip`;
        let assetName = `${GITHUB_REPO}-${tag}.zip`;
        let commitMessage = `New version ${tag} is ready to install.`;

        // Best-effort fetch release notes/asset if API isn't rate-limited
        try {
          const relRes = await fetch(
            `https://api.github.com/repos/${GITHUB_USERNAME}/${GITHUB_REPO}/releases/latest`,
            { headers: buildHeaders(), cache: 'no-store' }
          );
          if (relRes.ok) {
            const rel = await relRes.json();
            const zipAsset = (rel.assets || []).find((a: { name?: string }) =>
              (a.name || '').toLowerCase().endsWith('.zip')
            );
            if (zipAsset?.browser_download_url) {
              zipUrl = zipAsset.browser_download_url;
              assetName = zipAsset.name || assetName;
            }
            if (rel.name || rel.body) {
              commitMessage = rel.name || rel.body;
            }
          }
        } catch {
          // ignore API error; raw manifest check already succeeded
        }

        return {
          hasUpdate: true,
          latestVersion: tag,
          latestSha: tag,
          shortSha: tag,
          commitMessage,
          commitDate: new Date().toISOString(),
          commitUrl: `https://github.com/${GITHUB_USERNAME}/${GITHUB_REPO}/releases/tag/${tag}`,
          zipUrl,
          assetName,
        };
      }

      // Current version is up to date with main
      return {
        hasUpdate: false,
        latestVersion: `v${currentVersion}`,
        latestSha: `v${currentVersion}`,
        shortSha: `v${currentVersion}`,
        commitMessage: 'Up to date',
        commitDate: '',
        commitUrl: `https://github.com/${GITHUB_USERNAME}/${GITHUB_REPO}/releases`,
        zipUrl: `https://github.com/${GITHUB_USERNAME}/${GITHUB_REPO}/releases/latest`,
        assetName: `${GITHUB_REPO}-v${currentVersion}.zip`,
      };
    }
  } catch {
    // fall through to API check if raw.githubusercontent.com failed
  }

  // 2. Fallback: GitHub Releases API
  try {
    const relRes = await fetch(
      `https://api.github.com/repos/${GITHUB_USERNAME}/${GITHUB_REPO}/releases/latest`,
      { headers: buildHeaders(), cache: 'no-store' }
    );
    if (relRes.ok) {
      const rel = await relRes.json();
      const tag: string = rel.tag_name || '';
      const zipAsset = (rel.assets || []).find((a: { name?: string }) =>
        (a.name || '').toLowerCase().endsWith('.zip')
      );
      const zipUrl =
        zipAsset?.browser_download_url ||
        rel.zipball_url ||
        `https://github.com/${GITHUB_USERNAME}/${GITHUB_REPO}/archive/refs/heads/main.zip`;
      const hasNewerVersion = tag ? isNewerSemver(tag, currentVersion) : false;
      return {
        hasUpdate: hasNewerVersion,
        latestVersion: tag || `v${currentVersion}`,
        latestSha: tag || currentVersion,
        shortSha: tag || `v${currentVersion}`,
        commitMessage: rel.name || rel.body || `Release ${tag}`,
        commitDate: rel.published_at || '',
        commitUrl: rel.html_url || `https://github.com/${GITHUB_USERNAME}/${GITHUB_REPO}/releases`,
        zipUrl,
        assetName: zipAsset?.name || `${GITHUB_REPO}-${tag || 'latest'}.zip`,
      };
    }
  } catch {
    // ignore
  }

  return null;
}

/**
 * Downloads the release ZIP silently in the background (no browser tab opened).
 */
export async function downloadUpdateSilently(zipUrl: string, filename: string): Promise<void> {
  if (typeof chrome !== 'undefined' && chrome.downloads?.download) {
    await new Promise<void>((resolve, reject) => {
      chrome.downloads.download(
        {
          url: zipUrl,
          filename,
          saveAs: false,
        },
        (downloadId) => {
          if (chrome.runtime.lastError || !downloadId) {
            reject(new Error(chrome.runtime.lastError?.message || 'Download failed'));
          } else {
            resolve();
          }
        }
      );
    });
    return;
  }

  const res = await fetch(zipUrl);
  const blob = await res.blob();
  const objUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(objUrl), 2000);
}
