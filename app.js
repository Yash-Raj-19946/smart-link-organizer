const STORAGE_KEY = "smart-link-organizer-data-v1";

function defaultWorkspace() {
  return {
    links: [],
    collections: [
      {
        id: "col-work",
        name: "Work Projects",
        description: "Links related to active work projects",
        createdAt: "2026-01-15"
      },
      {
        id: "col-learning",
        name: "Learning Resources",
        description: "Educational content and tutorials",
        createdAt: "2026-02-10"
      },
      {
        id: "col-ui",
        name: "UI Components",
        description: "Component libraries and design systems",
        createdAt: "2026-01-20"
      },
      {
        id: "col-tools",
        name: "Developer Tools",
        description: "Useful tools and utilities",
        createdAt: "2026-03-01"
      },
      {
        id: "col-media",
        name: "Movies and Anime",
        description: "Films, anime, shows, and entertainment links",
        createdAt: "2026-03-02"
      },
      {
        id: "col-courses",
        name: "Courses and Learning",
        description: "Courses, lessons, and certification resources",
        createdAt: "2026-03-03"
      },
      {
        id: "col-ai",
        name: "AI and Research",
        description: "AI tools, prompts, papers, and experiments",
        createdAt: "2026-03-04"
      }
    ],
    tags: [
      "General",
      "Design",
      "Development",
      "Resources",
      "Inspiration",
      "Tutorial",
      "Tools",
      "Articles",
      "Documentation",
      "Learning",
      "Course",
      "AI",
      "Research",
      "Prompt",
      "Anime",
      "Movies",
      "Games",
      "Music",
      "News",
      "Shopping",
      "Career",
      "Productivity",
      "Reference"
    ]
  };
}

const seed = {
  user: {
    loggedIn: false,
    id: "",
    name: "John Doe",
    email: "john.doe@example.com"
  },
  links: [
    {
      id: crypto.randomUUID(),
      url: "https://css-tricks.com",
      title: "CSS-Tricks - Tips, Tricks, and Techniques",
      domain: "css-tricks.com",
      tags: ["Articles", "Tutorial"],
      collectionId: "col-learning",
      opens: 23,
      createdAt: "2026-02-20"
    },
    {
      id: crypto.randomUUID(),
      url: "https://developer.mozilla.org",
      title: "MDN Web Docs",
      domain: "developer.mozilla.org",
      tags: ["Development", "Documentation"],
      collectionId: "col-learning",
      opens: 89,
      createdAt: "2026-02-23"
    },
    {
      id: crypto.randomUUID(),
      url: "https://react.dev",
      title: "React Documentation - Getting Started",
      domain: "react.dev",
      tags: ["Development", "Documentation"],
      collectionId: "col-ui",
      opens: 78,
      createdAt: "2026-02-26"
    },
    {
      id: crypto.randomUUID(),
      url: "https://tailwindcss.com",
      title: "Tailwind CSS - Rapidly build modern websites",
      domain: "tailwindcss.com",
      tags: ["Development", "Tools"],
      collectionId: "col-tools",
      opens: 32,
      createdAt: "2026-02-25"
    }
  ],
  collections: defaultWorkspace().collections,
  tags: defaultWorkspace().tags,
  workspaces: {},
  ui: {
    route: "dashboard",
    search: "",
    tagFilter: "",
    collectionFilter: "",
    collectionFocus: "",
    sortBy: "",
    sortDir: "desc",
    menuOpen: false,
    authMode: "login",
    addLinkTags: [],
    addLinkTagDraft: "",
    addLinkDraft: {
      url: "",
      title: "",
      collectionId: ""
    }
  }
};

const app = document.getElementById("app");
const state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(seed);
    const parsed = JSON.parse(raw);
    const workspaces = parsed.workspaces || {};
    const activeUserId = parsed.user?.loggedIn ? String(parsed.user.id || "") : "";
    let activeWorkspace = activeUserId ? workspaces[activeUserId] : null;

    if (!activeWorkspace && activeUserId) {
      const migratedLinks = Array.isArray(parsed.links) ? parsed.links : [];
      const migratedCollections = Array.isArray(parsed.collections) ? parsed.collections : [];
      const migratedTags = Array.isArray(parsed.tags) ? parsed.tags : [];
      const hasLegacyWorkspace = migratedLinks.length || migratedCollections.length || migratedTags.length;
      if (hasLegacyWorkspace) {
        activeWorkspace = {
          links: migratedLinks,
          collections: migratedCollections,
          tags: migratedTags
        };
        workspaces[activeUserId] = activeWorkspace;
      }
    }

    const baseWorkspace = defaultWorkspace();
    const mergedTags = [...new Set([...(activeWorkspace?.tags || []), ...baseWorkspace.tags])];
    const mergedCollections = [...(activeWorkspace?.collections || [])];
    baseWorkspace.collections.forEach((collection) => {
      const exists = mergedCollections.some((item) => item.name.toLowerCase() === collection.name.toLowerCase());
      if (!exists) mergedCollections.push(collection);
    });

    return {
      ...structuredClone(seed),
      ...parsed,
      links: activeWorkspace?.links || [],
      tags: mergedTags,
      collections: mergedCollections,
      workspaces,
      ui: {
        ...seed.ui,
        ...(parsed.ui || {}),
        addLinkDraft: { ...seed.ui.addLinkDraft, ...((parsed.ui || {}).addLinkDraft || {}) }
      },
      user: { ...seed.user, ...(parsed.user || {}) }
    };
  } catch {
    return structuredClone(seed);
  }
}

function persist() {
  if (!state.workspaces) state.workspaces = {};
  if (state.user.id) {
    state.workspaces[state.user.id] = {
      links: state.links,
      collections: state.collections,
      tags: state.tags
    };
  }

  const toSave = {
    user: state.user,
    ui: state.ui,
    workspaces: state.workspaces
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(value) {
  const date = new Date(value);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function getInitials(name) {
  return name
    .split(" ")
    .map((x) => x[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function normalizeUrl(url) {
  let next = url.trim();
  if (!next.startsWith("http://") && !next.startsWith("https://")) {
    next = `https://${next}`;
  }
  return next;
}

function stripWww(hostname) {
  return hostname.replace(/^www\./i, "");
}

function cleanTitleText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function normalizeTitleText(title, domain) {
  let next = cleanTitleText(title);
  if (!next) return "";

  const segments = next
    .split(/\s(?:\||-|\u2022|\u00b7|\u2014|\u2013)\s/)
    .map((segment) => cleanTitleText(segment))
    .filter(Boolean);

  if (segments.length > 1) {
    const best = segments.find((segment) => {
      const lowered = segment.toLowerCase();
      return !lowered.includes(domain.toLowerCase()) && segment.length >= 4;
    });
    if (best) next = best;
  }

  next = next.replace(/^(watch|download|stream|read)\s+/i, "");
  next = next.replace(/\s+(online|free online).*$/i, "");
  next = next.replace(/\s+\|\s+chatgpt$/i, "");
  next = next.replace(/\s+-\s+chatgpt$/i, "");

  if (next.includes(":") && next.length > 70) {
    next = cleanTitleText(next.split(":")[0]);
  }

  return cleanTitleText(next);
}

function deriveTitleFromUrl(url, domain) {
  try {
    const parsed = new URL(url);
    const pathParts = parsed.pathname
      .split("/")
      .map((part) => decodeURIComponent(part))
      .map((part) => part.trim())
      .filter(Boolean)
      .filter((part) => !/^\d+$/.test(part))
      .filter((part) => !/^[a-f0-9-]{16,}$/i.test(part));

    for (let i = pathParts.length - 1; i >= 0; i -= 1) {
      const candidate = pathParts[i]
        .replace(/[-_+.]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      const normalized = normalizeTitleText(candidate, domain);
      if (normalized && normalized.toLowerCase() !== domain.toLowerCase()) {
        return normalized.replace(/\b\w/g, (char) => char.toUpperCase());
      }
    }

    const queryHints = ["title", "name", "q", "query"];
    for (const key of queryHints) {
      const value = parsed.searchParams.get(key);
      const normalized = normalizeTitleText(value, domain);
      if (normalized) return normalized;
    }
  } catch {
    return "";
  }

  return "";
}

function parseDomain(url) {
  try {
    return stripWww(new URL(url).hostname);
  } catch {
    return "invalid-domain";
  }
}

function asOrigin(url, fallbackDomain) {
  try {
    return new URL(url).origin;
  } catch {
    return `https://${fallbackDomain}`;
  }
}

async function extractTitleFromUrl(url) {
  if (!window.api?.extractMetadata) return "";
  try {
    const data = await window.api.extractMetadata(url);
    return String(data?.title || "").trim();
  } catch {
    return "";
  }
}

function filteredLinks() {
  const search = state.ui.search.trim().toLowerCase();
  return state.links.filter((link) => {
    const matchesSearch =
      !search ||
      [link.title, link.url, link.domain, ...link.tags]
        .join(" ")
        .toLowerCase()
        .includes(search);
    const matchesTag = !state.ui.tagFilter || link.tags.includes(state.ui.tagFilter);
    const matchesCollection = !state.ui.collectionFilter || link.collectionId === state.ui.collectionFilter;
    return matchesSearch && matchesTag && matchesCollection;
  });
}

function collectionName(id) {
  return state.collections.find((item) => item.id === id)?.name || "Unassigned";
}

function createTag(tagName, options = {}) {
  const trimmed = String(tagName || "").trim();
  if (!trimmed) return false;
  if (state.tags.some((tag) => tag.toLowerCase() === trimmed.toLowerCase())) {
    if (!options.silent) addToast("Tag already exists.", "error");
    return false;
  }
  state.tags.push(trimmed);
  state.tags.sort((a, b) => a.localeCompare(b));
  persist();
  if (!options.skipRender) render();
  if (!options.silent) addToast("Tag created.");
  return trimmed;
}

function createCollection(name, options = {}) {
  const trimmed = String(name || "").trim();
  if (!trimmed) return false;
  const exists = state.collections.some((item) => item.name.toLowerCase() === trimmed.toLowerCase());
  if (exists) {
    if (!options.silent) addToast("Collection already exists.", "error");
    return false;
  }
  const collection = {
    id: `col-${crypto.randomUUID().slice(0, 8)}`,
    name: trimmed,
    description: options.description || "Custom collection",
    createdAt: new Date().toISOString().slice(0, 10)
  };
  state.collections.push(collection);
  persist();
  if (!options.skipRender) render();
  if (!options.silent) addToast("Collection created.");
  return collection;
}

function renameTag(currentTag, nextTagName) {
  const current = String(currentTag || "").trim();
  const next = String(nextTagName || "").trim();
  if (!current || !next) return false;
  if (current.toLowerCase() !== next.toLowerCase() && state.tags.some((tag) => tag.toLowerCase() === next.toLowerCase())) {
    addToast("Tag already exists.", "error");
    return false;
  }

  state.tags = state.tags.map((tag) => (tag === current ? next : tag));
  state.links.forEach((link) => {
    if (link.tags.includes(current)) {
      link.tags = [...new Set(link.tags.map((tag) => (tag === current ? next : tag)))];
    }
  });
  state.ui.addLinkTags = state.ui.addLinkTags.map((tag) => (tag === current ? next : tag));
  persist();
  render();
  addToast("Tag updated.");
  return true;
}

function deleteTag(tagToDelete) {
  const target = String(tagToDelete || "").trim();
  if (!target) return false;
  state.tags = state.tags.filter((tag) => tag !== target);
  state.links.forEach((link) => {
    if (link.tags.includes(target)) {
      const nextTags = link.tags.filter((tag) => tag !== target);
      link.tags = nextTags.length ? nextTags : ["General"];
    }
  });
  state.ui.addLinkTags = state.ui.addLinkTags.filter((tag) => tag !== target);
  if (!state.tags.includes("General")) state.tags.unshift("General");
  persist();
  render();
  addToast("Tag deleted.");
  return true;
}

function updateCollection(collectionId, patch) {
  const collection = state.collections.find((item) => item.id === collectionId);
  if (!collection) return false;

  const nextName = String(patch.name ?? collection.name).trim();
  const nextDescription = String(patch.description ?? collection.description).trim() || "Custom collection";
  if (!nextName) return false;
  const duplicate = state.collections.some(
    (item) => item.id !== collectionId && item.name.toLowerCase() === nextName.toLowerCase()
  );
  if (duplicate) {
    addToast("Collection already exists.", "error");
    return false;
  }

  collection.name = nextName;
  collection.description = nextDescription;
  persist();
  render();
  addToast("Collection updated.");
  return true;
}

function deleteCollection(collectionId) {
  const exists = state.collections.some((item) => item.id === collectionId);
  if (!exists) return false;
  state.collections = state.collections.filter((item) => item.id !== collectionId);
  state.links.forEach((link) => {
    if (link.collectionId === collectionId) link.collectionId = "";
  });
  if (state.ui.collectionFilter === collectionId) state.ui.collectionFilter = "";
  if (state.ui.addLinkDraft.collectionId === collectionId) state.ui.addLinkDraft.collectionId = "";
  persist();
  render();
  addToast("Collection deleted.");
  return true;
}

function setAddLinkTags(tags) {
  state.ui.addLinkTags = [...new Set(tags.filter(Boolean))];
  persist();
  render();
}

function updateAddLinkDraft(patch) {
  state.ui.addLinkDraft = { ...state.ui.addLinkDraft, ...patch };
  persist();
}

function addSelectedTag(tag) {
  const trimmed = String(tag || "").trim();
  if (!trimmed) return;
  if (state.ui.addLinkTags.includes(trimmed)) return;
  setAddLinkTags([...state.ui.addLinkTags, trimmed]);
}

function removeSelectedTag(tag) {
  setAddLinkTags(state.ui.addLinkTags.filter((item) => item !== tag));
}

function openCollectionLinks(collectionId) {
  updateUi({
    route: "collections",
    collectionFocus: collectionId,
    tagFilter: "",
    collectionFilter: "",
    menuOpen: false
  });
}

function sortedLinks(links) {
  if (!state.ui.sortBy) return links;
  const direction = state.ui.sortDir === "asc" ? 1 : -1;
  return [...links].sort((a, b) => {
    if (state.ui.sortBy === "opens") {
      return (a.opens - b.opens) * direction;
    }
    if (state.ui.sortBy === "lastOpened") {
      const aDate = new Date(a.createdAt).getTime();
      const bDate = new Date(b.createdAt).getTime();
      return (aDate - bDate) * direction;
    }
    return 0;
  });
}

function openTagLinks(tag) {
  updateUi({
    route: "tags",
    tagFilter: tag,
    collectionFilter: "",
    collectionFocus: "",
    menuOpen: false
  });
}

function updateUi(patch) {
  state.ui = { ...state.ui, ...patch };
  persist();
  render();
}

function activateWorkspaceForUser(userId) {
  const baseWorkspace = defaultWorkspace();
  const workspace = state.workspaces?.[userId] || structuredClone(baseWorkspace);
  const mergedCollections = [...(workspace.collections || [])];
  baseWorkspace.collections.forEach((collection) => {
    const exists = mergedCollections.some((item) => item.name.toLowerCase() === collection.name.toLowerCase());
    if (!exists) mergedCollections.push(collection);
  });

  state.links = Array.isArray(workspace.links) ? workspace.links : [];
  state.collections = mergedCollections;
  state.tags = [...new Set([...(workspace.tags || []), ...baseWorkspace.tags])];
}

function setAuthenticatedUser(user) {
  state.user = {
    ...state.user,
    id: String(user.id || ""),
    name: String(user.name || "").trim() || state.user.name,
    email: String(user.email || "").trim() || state.user.email,
    loggedIn: true
  };
  if (!state.workspaces) state.workspaces = {};
  if (!state.workspaces[state.user.id]) {
    state.workspaces[state.user.id] = structuredClone(defaultWorkspace());
  }
  activateWorkspaceForUser(state.user.id);
  state.ui.route = "dashboard";
  state.ui.authMode = "login";
  persist();
  render();
}

function navigate(route) {
  const patch = { route, menuOpen: false };
  if (route === "collections") patch.collectionFocus = "";
  if (route === "tags") patch.collectionFilter = "";
  updateUi(patch);
}

function addToast(message, type = "ok") {
  const el = document.createElement("div");
  el.className = `notice ${type}`;
  el.textContent = message;
  const host = document.querySelector("[data-toast]");
  if (!host) return;
  host.textContent = "";
  host.appendChild(el);
  setTimeout(() => {
    if (host.contains(el)) host.removeChild(el);
  }, 2200);
}

async function refreshLinkMetadata(linkId, url, fallbackDomain) {
  const metadataTitle = await extractTitleFromUrl(url);
  if (!metadataTitle) return;
  const link = state.links.find((item) => item.id === linkId);
  if (!link) return;
  if (!link.metadataPending) return;
  link.title = metadataTitle;
  link.metadataPending = false;
  persist();
  render();
}

function captureFocusState() {
  const active = document.activeElement;
  if (!active) return null;

  const selector = active.id ? `#${active.id}` : active.name ? `[name="${active.name}"]` : "";
  if (!selector) return null;

  return {
    selector,
    selectionStart: typeof active.selectionStart === "number" ? active.selectionStart : null,
    selectionEnd: typeof active.selectionEnd === "number" ? active.selectionEnd : null
  };
}

function restoreFocusState(snapshot) {
  if (!snapshot) return;
  const target = document.querySelector(snapshot.selector);
  if (!target) return;
  target.focus();
  if (typeof target.setSelectionRange === "function" && snapshot.selectionStart !== null && snapshot.selectionEnd !== null) {
    target.setSelectionRange(snapshot.selectionStart, snapshot.selectionEnd);
  }
}

function authView() {
  const isSignup = state.ui.authMode === "signup";
  return `
    <div class="auth-shell">
      <form class="auth-card" id="${isSignup ? "signup-form" : "login-form"}">
        <div class="brand-mark">🔖</div>
        <h1 class="auth-title">${isSignup ? "Create account" : "Welcome back"}</h1>
        <p class="auth-subtitle">${isSignup ? "Sign up for your Smart Link Organizer account" : "Sign in to your Smart Link Organizer account"}</p>
        <div class="form-stack">
          ${
            isSignup
              ? `<div class="field">
            <label>Name</label>
            <input required name="name" placeholder="Enter your name" value="${escapeHtml(state.user.name)}" />
          </div>`
              : ""
          }
          <div class="field">
            <label>Email</label>
            <input required type="email" placeholder="Enter your email" value="${escapeHtml(state.user.email)}" name="email" />
          </div>
          <div class="field">
            <label>Password</label>
            <div class="password-field">
              <input required type="password" placeholder="Enter your password" name="password" />
              <button class="password-toggle" type="button" data-password-toggle="password" aria-label="Show password">
                <span class="eye-open" aria-hidden="true">Show</span>
                <span class="eye-close" aria-hidden="true">Hide</span>
              </button>
            </div>
          </div>
          ${
            isSignup
              ? `<div class="field">
            <label>Confirm Password</label>
            <div class="password-field">
              <input required type="password" placeholder="Confirm your password" name="confirmPassword" />
              <button class="password-toggle" type="button" data-password-toggle="confirmPassword" aria-label="Show confirm password">
                <span class="eye-open" aria-hidden="true">Show</span>
                <span class="eye-close" aria-hidden="true">Hide</span>
              </button>
            </div>
          </div>`
              : `<label class="checkbox-row"><input type="checkbox" /> Remember me</label>`
          }
          <button class="primary-btn" type="submit">${isSignup ? "Create account" : "Sign in"}</button>
        </div>
        <div class="auth-foot">
          ${
            isSignup
              ? `Already have an account? <button type="button" class="auth-switch" id="auth-switch-btn">Sign in</button>`
              : `Don&apos;t have an account? <button type="button" class="auth-switch" id="auth-switch-btn">Sign up</button>`
          }
        </div>
        <div data-toast></div>
      </form>
    </div>
  `;
}

function topBar() {
  return `
    <header class="topbar">
      <div class="logo"><div class="logo-badge">🔖</div>Smart Link Organizer</div>
      <div class="search-box"><input id="global-search" placeholder="Search links, tags, collections..." value="${escapeHtml(state.ui.search)}" /></div>
      <div class="top-actions">
        <button class="primary-btn" data-route="add-link">+ Add Link</button>
        <div class="relative">
          <button class="avatar-btn" id="avatar-toggle">${getInitials(state.user.name)}</button>
          ${
            state.ui.menuOpen
              ? `<div class="user-menu"><button data-route="profile">Profile</button><button id="logout-btn">Log out</button></div>`
              : ""
          }
        </div>
      </div>
    </header>
  `;
}

function sideBar() {
  const route = state.ui.route;
  const icons = {
    dashboard: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
        <rect x="14" y="3" width="7" height="11" rx="1.5"></rect>
        <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
        <rect x="14" y="18" width="7" height="3" rx="1.5"></rect>
      </svg>`,
    "all-links": `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 12a3 3 0 0 1 3-3h3"></path>
        <path d="M15 12a3 3 0 0 1-3 3H9"></path>
        <path d="M7 8H6a4 4 0 0 0 0 8h1"></path>
        <path d="M17 8h1a4 4 0 0 1 0 8h-1"></path>
      </svg>`,
    collections: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
      </svg>`,
    tags: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 13l-7 7-9-9V4h7z"></path>
        <circle cx="8.5" cy="8.5" r="1.2"></circle>
      </svg>`,
    "add-link": `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 5v14"></path>
        <path d="M5 12h14"></path>
      </svg>`,
    profile: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5"></circle>
        <path d="M5 19a7 7 0 0 1 14 0"></path>
      </svg>`
  };
  const entry = (key, label) =>
    `<button class="nav-btn ${route === key ? "active" : ""}" data-route="${key}"><span class="nav-icon">${icons[key]}</span><span>${label}</span></button>`;

  return `
    <aside class="sidebar">
      <div class="nav-group">
        ${entry("dashboard", "Dashboard")}
        ${entry("all-links", "All Links")}
        ${entry("collections", "Collections")}
        ${entry("tags", "Tags")}
      </div>
      <div class="divider"></div>
      <div class="nav-group">
        ${entry("add-link", "Add New Link")}
        ${entry("profile", "Profile")}
      </div>
    </aside>
  `;
}

function dashboardView() {
  const links = filteredLinks();
  const top = [...links].sort((a, b) => b.opens - a.opens).slice(0, 5);

  return `
    <section>
      <div class="page-head">
        <div><h1>Dashboard</h1><p class="page-sub">${links.length} links found</p></div>
      </div>
      <div class="stats">
        <div class="stat"><strong>${state.links.length}</strong><span>Total Links</span></div>
        <div class="stat"><strong>${state.collections.length}</strong><span>Collections</span></div>
        <div class="stat"><strong>${state.tags.length}</strong><span>Tags</span></div>
        <div class="stat"><strong>${state.links.reduce((sum, item) => sum + item.opens, 0)}</strong><span>Total Opens</span></div>
      </div>
      <div class="panel" style="margin-top:14px;">
        <h3 style="margin:0 0 10px;">Most Opened Links</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Domain</th><th>Collection</th><th>Open Count</th></tr></thead>
            <tbody>
              ${
                top.length
                  ? top
                      .map(
                        (link) =>
                          `<tr><td><a class="link-title" href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer">${escapeHtml(
                            link.title
                          )}</a></td><td><a href="${escapeHtml(asOrigin(link.url, link.domain))}" target="_blank" rel="noreferrer">${escapeHtml(
                            link.domain
                          )}</a></td><td>${escapeHtml(collectionName(link.collectionId))}</td><td>${link.opens}</td></tr>`
                      )
                      .join("")
                  : `<tr><td colspan="4" class="empty">No links yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function allLinksView() {
  const links = sortedLinks(filteredLinks());
  const sortHeader = (label, key) => {
    const active = state.ui.sortBy === key;
    return `<button class="sort-btn ${active ? "active" : ""}" type="button" data-sort-key="${key}">
      ${active ? `<span class="sort-clear" data-sort-clear="${key}">×</span>` : ""}
      <span>${label}</span>
      <span class="sort-arrows">${active && state.ui.sortDir === "asc" ? "↓↑" : "↑↓"}</span>
    </button>`;
  };

  return `
    <section>
      <div class="page-head">
        <div><h1>All Links</h1><p class="page-sub">${links.length} links found</p></div>
      </div>
      <div class="filters">
        <select id="tag-filter"><option value="">All Tags</option>${state.tags
          .map((tag) => `<option value="${escapeHtml(tag)}" ${state.ui.tagFilter === tag ? "selected" : ""}>${escapeHtml(tag)}</option>`)
          .join("")}</select>
        <select id="collection-filter"><option value="">All Collections</option>${state.collections
          .map(
            (collection) =>
              `<option value="${collection.id}" ${state.ui.collectionFilter === collection.id ? "selected" : ""}>${escapeHtml(collection.name)}</option>`
          )
          .join("")}</select>
        <button class="secondary-btn" id="clear-filters">Clear Filters</button>
      </div>
      <div class="table-wrap">
        <table class="links-table">
          <thead><tr><th>Title</th><th>Domain</th><th>Tags</th><th>Collection</th><th>${sortHeader("Open Count", "opens")}</th><th>${sortHeader(
            "Last Opened",
            "lastOpened"
          )}</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              links.length
                ? links
                    .map(
                      (link) => `<tr>
                  <td><a class="link-title" href="${escapeHtml(link.url)}" data-open-id="${link.id}" target="_blank" rel="noreferrer">${escapeHtml(
                        link.title
                      )}</a></td>
                  <td class="muted"><a href="${escapeHtml(asOrigin(link.url, link.domain))}" target="_blank" rel="noreferrer">${escapeHtml(
                        link.domain
                      )}</a></td>
                  <td>${link.tags.map((tag) => `<span class="tag-chip">${escapeHtml(tag)}</span>`).join("")}</td>
                  <td><span class="collection-chip">${escapeHtml(collectionName(link.collectionId))}</span></td>
                  <td>${link.opens}</td>
                  <td class="muted">${formatDate(link.createdAt)}</td>
                  <td><button class="danger-btn" type="button" data-delete-id="${link.id}">Delete</button></td>
                </tr>`
                    )
                    .join("")
                : `<tr><td colspan="7" class="empty">No links match your search and filters.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function tagsView() {
  const usage = state.tags
    .map((tag) => ({ tag, count: state.links.filter((link) => link.tags.includes(tag)).length }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  const activeTag = state.ui.tagFilter;
  const taggedLinks = activeTag ? state.links.filter((link) => link.tags.includes(activeTag)) : [];

  return `
    <section>
      <div class="page-head">
        <div><h1>Tags</h1><p class="page-sub">Browse and manage your tags</p></div>
        <button class="primary-btn" id="new-tag-btn">+ New Tag</button>
      </div>
      <div class="panel tag-browser">
        ${
          usage.length
            ? usage
                .map(
                  (item) => `<button class="tag-browser-pill ${activeTag === item.tag ? "active" : ""}" type="button" data-tag-open="${escapeHtml(
                    item.tag
                  )}">
                    <span class="tag-browser-icon">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M20 13l-7 7-9-9V4h7z"></path>
                        <circle cx="8.5" cy="8.5" r="1.2"></circle>
                      </svg>
                    </span>
                    <span>${escapeHtml(item.tag)}</span>
                    <span class="tag-browser-count">${item.count}</span>
                  </button>`
                )
                .join("")
            : `<div class="empty">No tags available.</div>`
        }
      </div>
      ${
        activeTag
          ? `<div class="tag-results-head">
        <div class="tag-results-title">
          <h2>Links tagged with "${escapeHtml(activeTag)}"</h2>
          <span class="tag-results-count">${taggedLinks.length} links</span>
        </div>
        <div class="item-actions">
          <button class="mini-action" type="button" data-tag-edit="${escapeHtml(activeTag)}">Edit</button>
          <button class="mini-action" type="button" id="clear-tag-view">Clear</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Title</th><th>Domain</th><th>All Tags</th><th>Open Count</th><th>Created</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              taggedLinks.length
                ? taggedLinks
                    .map(
                      (link) => `<tr>
                  <td><a class="link-title" href="${escapeHtml(link.url)}" data-open-id="${link.id}" target="_blank" rel="noreferrer">${escapeHtml(
                        link.title
                      )}</a></td>
                  <td class="muted"><a href="${escapeHtml(asOrigin(link.url, link.domain))}" target="_blank" rel="noreferrer">${escapeHtml(
                        link.domain
                      )}</a></td>
                  <td>${link.tags
                    .map(
                      (tag) => `<span class="tag-chip ${tag === activeTag ? "tag-chip-active" : ""}">${escapeHtml(tag)}</span>`
                    )
                    .join("")}</td>
                  <td>${link.opens}</td>
                  <td class="muted">${formatDate(link.createdAt)}</td>
                  <td><button class="danger-btn" type="button" data-delete-id="${link.id}">Delete</button></td>
                </tr>`
                    )
                    .join("")
                : `<tr><td colspan="6" class="empty">No links found for this tag.</td></tr>`
            }
          </tbody>
        </table>
      </div>`
          : ""
      }
      <div data-toast></div>
    </section>
  `;
}

function collectionsView() {
  const focusedCollection = state.collections.find((item) => item.id === state.ui.collectionFocus);
  if (focusedCollection) {
    const links = state.links.filter((link) => link.collectionId === focusedCollection.id);
    return `
      <section>
        <div class="collection-detail-top">
          <button class="ghost-btn back-btn" type="button" id="back-to-collections">
            <span class="back-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M15 18l-6-6 6-6"></path>
              </svg>
            </span>
            <span>Back to Collections</span>
          </button>
          <div class="item-actions">
            <button class="mini-action" type="button" data-collection-edit="${focusedCollection.id}">Edit Collection</button>
            <button class="mini-action" type="button" id="add-link-to-focused-collection">Add Link</button>
          </div>
        </div>
        <div class="collection-detail-head">
          <h1>${escapeHtml(focusedCollection.name)}</h1>
          <p class="page-sub">${escapeHtml(focusedCollection.description)}</p>
          <div class="collection-detail-meta">
            <span class="tag-results-count">${links.length} links</span>
            <span class="muted">Created ${formatDate(focusedCollection.createdAt)}</span>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Domain</th><th>Tags</th><th>Open Count</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>
              ${
                links.length
                  ? links
                      .map(
                        (link) => `<tr>
                    <td><a class="link-title" href="${escapeHtml(link.url)}" data-open-id="${link.id}" target="_blank" rel="noreferrer">${escapeHtml(
                          link.title
                        )}</a></td>
                    <td class="muted"><a href="${escapeHtml(asOrigin(link.url, link.domain))}" target="_blank" rel="noreferrer">${escapeHtml(
                          link.domain
                        )}</a></td>
                    <td>${link.tags.map((tag) => `<span class="tag-chip">${escapeHtml(tag)}</span>`).join("")}</td>
                    <td>${link.opens}</td>
                    <td class="muted">${formatDate(link.createdAt)}</td>
                    <td><button class="danger-btn" type="button" data-delete-id="${link.id}">Delete</button></td>
                  </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="6" class="empty">No links in this collection yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>
        <div data-toast></div>
      </section>
    `;
  }

  return `
    <section>
      <div class="page-head">
        <div><h1>Collections</h1><p class="page-sub">Organize your links into collections</p></div>
        <button class="primary-btn" id="new-collection-btn">+ New Collection</button>
      </div>
      <div class="grid-cards">
        ${[...state.collections]
          .map((collection) => ({
            collection,
            total: state.links.filter((link) => link.collectionId === collection.id).length
          }))
          .sort((a, b) => b.total - a.total || a.collection.name.localeCompare(b.collection.name))
          .map(({ collection, total }) => {
            return `<article class="card collection-card" data-collection-open="${collection.id}" title="${escapeHtml(
              `${collection.description} • ${total} links`
            )}">
              <div class="collection-card-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                </svg>
              </div>
              <div class="card-actions">
                <button class="mini-action" type="button" data-collection-edit="${collection.id}">Edit</button>
              </div>
              <h3>${escapeHtml(collection.name)}</h3>
              <p>${escapeHtml(collection.description)}</p>
              <div class="meta-row"><span>${total} links</span><span>${formatDate(collection.createdAt)}</span></div>
            </article>`;
          })
          .join("")}
      </div>
      <div data-toast></div>
    </section>
  `;
}

function addLinkView() {
  const availableTags = state.tags.filter((tag) => !state.ui.addLinkTags.includes(tag)).sort((a, b) => a.localeCompare(b));

  return `
    <section>
      <div class="page-head">
        <div><h1>Add New Link</h1><p class="page-sub">Save a link to your collection</p></div>
      </div>
      <form class="panel form-stack" id="add-link-form">
        <div class="field">
          <label>URL</label>
          <input required name="url" placeholder="https://example.com" value="${escapeHtml(state.ui.addLinkDraft.url)}" />
        </div>
        <div class="field">
          <label>Title (Optional)</label>
          <input name="title" placeholder="Auto-filled from URL metadata if empty" value="${escapeHtml(state.ui.addLinkDraft.title)}" />
        </div>
        <div class="field">
          <label>Tags</label>
          <div class="select-row">
            <select id="tag-choice" name="tagChoice">
              <option value="">Select a tag</option>
              ${availableTags.map((tag) => `<option value="${escapeHtml(tag)}">${escapeHtml(tag)}</option>`).join("")}
            </select>
            <button class="secondary-btn compact-btn" type="button" id="add-tag-to-link-btn">Add Tag</button>
            <button class="ghost-btn compact-btn" type="button" id="new-tag-inline-btn">+ New Tag</button>
          </div>
          <div class="selected-tags">
            ${
              state.ui.addLinkTags.length
                ? state.ui.addLinkTags
                    .map(
                      (tag) =>
                        `<button class="tag-chip interactive-chip removable-chip" type="button" data-remove-link-tag="${escapeHtml(tag)}">${escapeHtml(
                          tag
                        )} ×</button>`
                    )
                    .join("")
                : `<span class="muted">No tags selected. "General" will be used if you save without tags.</span>`
            }
          </div>
        </div>
        <div class="field">
          <label>Collection (Optional)</label>
          <div class="select-row">
            <select name="collectionId">
              <option value="">No collection</option>
              ${state.collections
                .map(
                  (item) =>
                    `<option value="${item.id}" ${state.ui.addLinkDraft.collectionId === item.id ? "selected" : ""}>${escapeHtml(item.name)}</option>`
                )
                .join("")}
            </select>
            <button class="ghost-btn compact-btn" type="button" id="new-collection-inline-btn">+ New Collection</button>
          </div>
        </div>
        <div class="row">
          <button class="primary-btn" type="submit">Save Link</button>
          <button class="secondary-btn" type="button" data-route="all-links">Cancel</button>
        </div>
      </form>
      <div data-toast></div>
    </section>
  `;
}

function profileView() {
  return `
    <section>
      <div class="page-head">
        <div><h1>Profile</h1><p class="page-sub">Manage your account settings and preferences</p></div>
      </div>
      <div class="stats" style="margin-bottom: 16px;">
        <div class="stat"><strong>${state.links.length}</strong><span>Total Links</span></div>
        <div class="stat"><strong>${state.collections.length}</strong><span>Collections</span></div>
        <div class="stat"><strong>${state.tags.length}</strong><span>Tags</span></div>
        <div class="stat"><strong>${state.links.reduce((sum, item) => sum + item.opens, 0)}</strong><span>Total Opens</span></div>
      </div>
      <form class="panel form-stack" id="profile-form">
        <div class="avatar">${getInitials(state.user.name)}</div>
        <div class="row">
          <div class="field"><label>Name</label><input required name="name" value="${escapeHtml(state.user.name)}" /></div>
          <div class="field"><label>Email</label><input required type="email" name="email" value="${escapeHtml(state.user.email)}" /></div>
        </div>
        <button class="primary-btn" type="submit" style="width:fit-content;">Save Changes</button>
      </form>
      <div data-toast></div>
    </section>
  `;
}

function routeView() {
  switch (state.ui.route) {
    case "dashboard":
      return dashboardView();
    case "all-links":
      return allLinksView();
    case "collections":
      return collectionsView();
    case "tags":
      return tagsView();
    case "add-link":
      return addLinkView();
    case "profile":
      return profileView();
    default:
      return allLinksView();
  }
}

function shellView() {
  return `
    <div class="app-shell">
      ${topBar()}
      <div class="app-grid">
        ${sideBar()}
        <main class="content">${routeView()}</main>
      </div>
    </div>
  `;
}

function render() {
  const focusSnapshot = captureFocusState();
  app.innerHTML = state.user.loggedIn ? shellView() : authView();
  bindEvents();
  restoreFocusState(focusSnapshot);
}

function bindEvents() {
  document.querySelectorAll("[data-route]").forEach((button) => {
    button.addEventListener("click", () => {
      navigate(button.dataset.route);
    });
  });

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const fd = new FormData(loginForm);
      const email = String(fd.get("email") || "").trim();
      const password = String(fd.get("password") || "");
      try {
        const result = await window.api.login(email, password);
        setAuthenticatedUser(result.user);
      } catch (error) {
        addToast(error.message, "error");
      }
    });
  }

  const signupForm = document.getElementById("signup-form");
  if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const fd = new FormData(signupForm);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const password = String(fd.get("password") || "");
      const confirmPassword = String(fd.get("confirmPassword") || "");

      if (password !== confirmPassword) {
        addToast("Passwords do not match.", "error");
        return;
      }

      try {
        const result = await window.api.signup(name, email, password);
        setAuthenticatedUser(result.user);
      } catch (error) {
        addToast(error.message, "error");
      }
    });
  }

  const authSwitchBtn = document.getElementById("auth-switch-btn");
  if (authSwitchBtn) {
    authSwitchBtn.addEventListener("click", () => {
      state.ui.authMode = state.ui.authMode === "signup" ? "login" : "signup";
      persist();
      render();
    });
  }

  document.querySelectorAll("[data-password-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fieldName = btn.dataset.passwordToggle;
      const input = document.querySelector(`input[name="${fieldName}"]`);
      if (!input) return;
      const nextType = input.type === "password" ? "text" : "password";
      input.type = nextType;
      btn.classList.toggle("visible", nextType === "text");
      btn.setAttribute("aria-label", nextType === "text" ? "Hide password" : "Show password");
      input.focus();
      const end = input.value.length;
      if (typeof input.setSelectionRange === "function") {
        input.setSelectionRange(end, end);
      }
    });
  });

  const search = document.getElementById("global-search");
  if (search) {
    search.addEventListener("input", (event) => {
      state.ui.search = event.target.value;
      persist();
      render();
    });
  }

  const avatarToggle = document.getElementById("avatar-toggle");
  if (avatarToggle) {
    avatarToggle.addEventListener("click", () => {
      updateUi({ menuOpen: !state.ui.menuOpen });
    });
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      state.user.loggedIn = false;
      state.user.id = "";
      state.ui.menuOpen = false;
      state.ui.authMode = "login";
      state.links = [];
      state.collections = structuredClone(defaultWorkspace().collections);
      state.tags = structuredClone(defaultWorkspace().tags);
      persist();
      render();
    });
  }

  const tagFilter = document.getElementById("tag-filter");
  if (tagFilter) {
    tagFilter.addEventListener("change", (event) => {
      updateUi({ tagFilter: event.target.value });
    });
  }

  const collectionFilter = document.getElementById("collection-filter");
  if (collectionFilter) {
    collectionFilter.addEventListener("change", (event) => {
      updateUi({ collectionFilter: event.target.value });
    });
  }

  const clearFilters = document.getElementById("clear-filters");
  if (clearFilters) {
    clearFilters.addEventListener("click", () => {
      updateUi({ tagFilter: "", collectionFilter: "" });
    });
  }

  document.querySelectorAll("[data-sort-key]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      if (event.target.closest("[data-sort-clear]")) return;
      const key = btn.dataset.sortKey;
      if (state.ui.sortBy === key) {
        updateUi({ sortBy: key, sortDir: state.ui.sortDir === "asc" ? "desc" : "asc" });
        return;
      }
      updateUi({ sortBy: key, sortDir: "desc" });
    });
  });

  document.querySelectorAll("[data-sort-clear]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      updateUi({ sortBy: "", sortDir: "desc" });
    });
  });

  document.querySelectorAll("a[data-open-id]").forEach((linkEl) => {
    linkEl.addEventListener("click", () => {
      const id = linkEl.dataset.openId;
      const hit = state.links.find((item) => item.id === id);
      if (hit) {
        hit.opens += 1;
        hit.createdAt = new Date().toISOString().slice(0, 10);
        persist();
      }
    });
  });

  document.querySelectorAll("button[data-delete-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.deleteId;
      const link = state.links.find((item) => item.id === id);
      if (!link) return;
      const confirmed = confirm(`Delete this link?\n\n${link.title}`);
      if (!confirmed) return;
      state.links = state.links.filter((item) => item.id !== id);
      persist();
      render();
      addToast("Link deleted.");
    });
  });

  document.querySelectorAll("[data-collection-open]").forEach((el) => {
    el.addEventListener("click", () => {
      openCollectionLinks(el.dataset.collectionOpen);
    });
  });

  document.querySelectorAll("button[data-tag-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.ui.route === "tags") {
        const nextTag = btn.dataset.tagOpen;
        updateUi({
          tagFilter: state.ui.tagFilter === nextTag ? "" : nextTag,
          collectionFilter: "",
          collectionFocus: ""
        });
        return;
      }
      openTagLinks(btn.dataset.tagOpen);
    });
  });

  const clearTagView = document.getElementById("clear-tag-view");
  if (clearTagView) {
    clearTagView.addEventListener("click", () => {
      updateUi({ tagFilter: "" });
    });
  }

  const backToCollections = document.getElementById("back-to-collections");
  if (backToCollections) {
    backToCollections.addEventListener("click", () => {
      updateUi({ collectionFocus: "" });
    });
  }

  const addLinkToFocusedCollection = document.getElementById("add-link-to-focused-collection");
  if (addLinkToFocusedCollection) {
    addLinkToFocusedCollection.addEventListener("click", () => {
      state.ui.addLinkDraft = { ...state.ui.addLinkDraft, collectionId: state.ui.collectionFocus };
      persist();
      navigate("add-link");
    });
  }

  document.querySelectorAll("button[data-tag-edit]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      const currentTag = btn.dataset.tagEdit;
      const action = prompt(`Edit tag "${currentTag}"\n\nEnter a new name, or type DELETE to remove it.`, currentTag);
      if (!action) return;
      const trimmed = action.trim();
      if (!trimmed) return;
      if (trimmed.toUpperCase() === "DELETE") {
        const confirmed = confirm(`Delete tag "${currentTag}"?`);
        if (!confirmed) return;
        deleteTag(currentTag);
        return;
      }
      renameTag(currentTag, trimmed);
    });
  });

  document.querySelectorAll("button[data-collection-edit]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      const collectionId = btn.dataset.collectionEdit;
      const collection = state.collections.find((item) => item.id === collectionId);
      if (!collection) return;
      const nextName = prompt(`Edit collection name`, collection.name);
      if (!nextName) return;
      const trimmedName = nextName.trim();
      if (!trimmedName) return;
      if (trimmedName.toUpperCase() === "DELETE") {
        const confirmed = confirm(`Delete collection "${collection.name}"? Links will become unassigned.`);
        if (!confirmed) return;
        deleteCollection(collectionId);
        return;
      }
      const nextDescription = prompt(`Edit collection description\n\nType DELETE here instead if you want to remove the collection.`, collection.description);
      if (nextDescription && nextDescription.trim().toUpperCase() === "DELETE") {
        const confirmed = confirm(`Delete collection "${collection.name}"? Links will become unassigned.`);
        if (!confirmed) return;
        deleteCollection(collectionId);
        return;
      }
      updateCollection(collectionId, { name: trimmedName, description: nextDescription ?? collection.description });
    });
  });

  const addTagToLinkBtn = document.getElementById("add-tag-to-link-btn");
  if (addTagToLinkBtn) {
    addTagToLinkBtn.addEventListener("click", () => {
      const select = document.getElementById("tag-choice");
      if (!select?.value) return;
      addSelectedTag(select.value);
    });
  }

  document.querySelectorAll("button[data-remove-link-tag]").forEach((btn) => {
    btn.addEventListener("click", () => {
      removeSelectedTag(btn.dataset.removeLinkTag);
    });
  });

  const newTagInlineBtn = document.getElementById("new-tag-inline-btn");
  if (newTagInlineBtn) {
    newTagInlineBtn.addEventListener("click", () => {
      const value = prompt("Enter tag name");
      if (!value) return;
      const createdTag = createTag(value, { skipRender: true });
      if (!createdTag) return;
      addSelectedTag(createdTag);
    });
  }

  const newCollectionInlineBtn = document.getElementById("new-collection-inline-btn");
  if (newCollectionInlineBtn) {
    newCollectionInlineBtn.addEventListener("click", () => {
      const value = prompt("Collection name");
      if (!value) return;
      const createdCollection = createCollection(value, { skipRender: true });
      if (!createdCollection) return;
      updateAddLinkDraft({ collectionId: createdCollection.id });
      persist();
      render();
      const select = document.querySelector('#add-link-form select[name="collectionId"]');
      if (select) select.value = createdCollection.id;
    });
  }

  const addLinkForm = document.getElementById("add-link-form");
  if (addLinkForm) {
    addLinkForm.querySelector('input[name="url"]')?.addEventListener("input", (event) => {
      updateAddLinkDraft({ url: event.target.value });
    });
    addLinkForm.querySelector('input[name="title"]')?.addEventListener("input", (event) => {
      updateAddLinkDraft({ title: event.target.value });
    });
    addLinkForm.querySelector('select[name="collectionId"]')?.addEventListener("change", (event) => {
      updateAddLinkDraft({ collectionId: event.target.value });
    });

    addLinkForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const fd = new FormData(addLinkForm);
      const rawUrl = String(fd.get("url") || "").trim();
      if (!rawUrl) {
        addToast("URL is required.", "error");
        return;
      }

      const url = normalizeUrl(rawUrl);
      let domain = parseDomain(url);
      if (domain === "invalid-domain") {
        addToast("Please enter a valid URL.", "error");
        return;
      }

      const tags = state.ui.addLinkTags.length ? [...state.ui.addLinkTags] : ["General"];
      tags.forEach((tag) => {
        if (!state.tags.includes(tag)) state.tags.push(tag);
      });

      const titleInput = String(fd.get("title") || "").trim();
      const linkId = crypto.randomUUID();
      const title = titleInput || deriveTitleFromUrl(url, domain) || domain;

      state.links.unshift({
        id: linkId,
        url,
        title,
        domain,
        tags,
        collectionId: String(fd.get("collectionId") || "") || "",
        metadataPending: !titleInput,
        opens: 0,
        createdAt: new Date().toISOString().slice(0, 10)
      });

      state.ui.addLinkTags = [];
      state.ui.addLinkTagDraft = "";
      state.ui.addLinkDraft = { url: "", title: "", collectionId: "" };
      persist();
      addLinkForm.reset();
      addToast("Link saved successfully.");
      if (!titleInput) {
        refreshLinkMetadata(linkId, url, domain);
      }
      setTimeout(() => navigate("all-links"), 450);
    });
  }

  const profileForm = document.getElementById("profile-form");
  if (profileForm) {
    profileForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const fd = new FormData(profileForm);
      state.user.name = String(fd.get("name") || "").trim();
      state.user.email = String(fd.get("email") || "").trim();
      persist();
      render();
      addToast("Profile updated.");
    });
  }

  const newTagBtn = document.getElementById("new-tag-btn");
  if (newTagBtn) {
    newTagBtn.addEventListener("click", () => {
      const value = prompt("Enter tag name");
      if (!value) return;
      createTag(value);
    });
  }

  const newCollectionBtn = document.getElementById("new-collection-btn");
  if (newCollectionBtn) {
    newCollectionBtn.addEventListener("click", () => {
      const name = prompt("Collection name");
      if (!name) return;
      createCollection(name);
    });
  }
}

render();
