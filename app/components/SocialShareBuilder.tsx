"use client";

import React, { useMemo, useState } from "react";

type PlatformId = "facebook" | "x" | "linkedin" | "messenger" | "whatsapp" | "telegram";

interface SocialShareForm {
  title: string;
  description: string;
  websiteUrl: string;
  imageUrl: string;
  facebookAppId: string;
}

interface PlatformConfig {
  id: PlatformId;
  label: string;
  color: string;
  iconClass: string;
  buildUrl: (options: { websiteUrl: string; title: string; description: string; message: string; facebookAppId: string }) => string;
  note?: string;
}

const PLATFORM_CONFIGS: PlatformConfig[] = [
  {
    id: "facebook",
    label: "Facebook",
    color: "#1877F2",
    iconClass: "fa-facebook-f",
    buildUrl: ({ websiteUrl, message }) => {
      const params = new URLSearchParams({
        u: websiteUrl,
        quote: message,
      });

      return `https://www.facebook.com/sharer/sharer.php?${params.toString()}`;
    },
  },
  {
    id: "x",
    label: "X",
    color: "#111827",
    iconClass: "fa-x-twitter",
    buildUrl: ({ websiteUrl, title, description }) => {
      const params = new URLSearchParams({
        url: websiteUrl,
        text: [title, description].filter(Boolean).join("\n\n"),
      });

      return `https://twitter.com/intent/tweet?${params.toString()}`;
    },
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    color: "#0A66C2",
    iconClass: "fa-linkedin-in",
    buildUrl: ({ websiteUrl }) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(websiteUrl)}`,
  },
  {
    id: "messenger",
    label: "Messenger",
    color: "#006AFF",
    iconClass: "fa-facebook-messenger",
    note: "Requires a Facebook App ID for the share dialog.",
    buildUrl: ({ websiteUrl, facebookAppId }) => {
      const params = new URLSearchParams({
        link: websiteUrl,
        app_id: facebookAppId.trim() || "YOUR_FACEBOOK_APP_ID",
        redirect_uri: websiteUrl,
      });

      return `https://www.facebook.com/dialog/send?${params.toString()}`;
    },
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    color: "#25D366",
    iconClass: "fa-whatsapp",
    buildUrl: ({ websiteUrl, title, description }) => {
      const message = [title, description, websiteUrl].filter(Boolean).join("\n\n");
      return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    },
  },
  {
    id: "telegram",
    label: "Telegram",
    color: "#229ED9",
    iconClass: "fa-telegram",
    buildUrl: ({ websiteUrl, title, description }) => {
      const message = [title, description].filter(Boolean).join("\n\n");
      const params = new URLSearchParams({
        url: websiteUrl,
        text: message,
      });

      return `https://t.me/share/url?${params.toString()}`;
    },
  },
];

const DEFAULT_PLATFORM_STATE: Record<PlatformId, boolean> = {
  facebook: true,
  x: true,
  linkedin: true,
  messenger: false,
  whatsapp: true,
  telegram: true,
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeWebsiteUrl(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

function buildShareMessage(title: string, description: string) {
  return [title.trim(), description.trim()].filter(Boolean).join("\n\n");
}

function buildPlatformHtml(options: {
  platform: PlatformConfig;
  shareUrl: string;
  iconOnly: boolean;
  useFontAwesome: boolean;
}) {
  const label = `Share on ${options.platform.label}`;
  const showText = !options.iconOnly || !options.useFontAwesome;
  const iconMarkup = options.useFontAwesome ? `<i class="fa-brands ${options.platform.iconClass}" aria-hidden="true"></i>` : "";
  const content = options.useFontAwesome
    ? showText
      ? `${iconMarkup}<span>${escapeHtml(label)}</span>`
      : iconMarkup
    : escapeHtml(label);
  const styles = [
    "display:inline-flex",
    "align-items:center",
    "justify-content:center",
    "gap:8px",
    "padding:12px 18px",
    "border-radius:9999px",
    `background:${options.platform.color}`,
    "color:#ffffff",
    "border:1px solid transparent",
    "font:600 14px/1.2 Arial, sans-serif",
    "text-decoration:none",
    "transition:transform 0.2s ease, opacity 0.2s ease",
    "cursor:pointer",
  ];

  if (options.useFontAwesome && options.iconOnly) {
    styles.push("width:44px");
    styles.push("height:44px");
    styles.push("padding:0");
  }

  return `<a href="${escapeHtml(options.shareUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(label)}" style="${styles.join("; ")}">${content}</a>`;
}

function buildHeadCode(options: {
  title: string;
  description: string;
  websiteUrl: string;
  imageUrl: string;
  useFontAwesome: boolean;
}) {
  const headLines = [
    "<!-- Open Graph -->",
    `<meta property="og:type" content="article" />`,
    `<meta property="og:title" content="${escapeHtml(options.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(options.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(options.websiteUrl)}" />`,
  ];

  try {
    const host = new URL(options.websiteUrl).hostname;
    if (host) {
      headLines.push(`<meta property="og:site_name" content="${escapeHtml(host)}" />`);
    }
  } catch {
    // Ignore invalid URLs here; the share links still use the normalized string.
  }

  if (options.imageUrl.trim()) {
    headLines.push(`<meta property="og:image" content="${escapeHtml(options.imageUrl.trim())}" />`);
  }

  if (options.useFontAwesome) {
    headLines.push("");
    headLines.push("<!-- Font Awesome -->");
    headLines.push('<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer" />');
  }

  return headLines.join("\n");
}

function getInitialForm(): SocialShareForm {
  return {
    title: "How we redesigned our homepage",
    description: "A short summary that works well in social previews and share dialogs.",
    websiteUrl: "https://example.com/article",
    imageUrl: "",
    facebookAppId: "",
  };
}

export default function SocialShareBuilder() {
  const [form, setForm] = useState<SocialShareForm>(() => getInitialForm());
  const [modalOpen, setModalOpen] = useState(false);
  const [useFontAwesome, setUseFontAwesome] = useState(false);
  const [iconOnly, setIconOnly] = useState(false);
  const [platforms, setPlatforms] = useState<Record<PlatformId, boolean>>(DEFAULT_PLATFORM_STATE);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const normalizedWebsiteUrl = useMemo(() => normalizeWebsiteUrl(form.websiteUrl), [form.websiteUrl]);
  const shareMessage = useMemo(() => buildShareMessage(form.title, form.description), [form.description, form.title]);
  const enabledPlatforms = useMemo(() => PLATFORM_CONFIGS.filter((platform) => platforms[platform.id]), [platforms]);

  const headCode = useMemo(() => {
    const shouldIncludeHead = platforms.facebook || useFontAwesome;

    if (!shouldIncludeHead || !normalizedWebsiteUrl) {
      return "";
    }

    return buildHeadCode({
      title: form.title.trim(),
      description: form.description.trim(),
      websiteUrl: normalizedWebsiteUrl,
      imageUrl: form.imageUrl.trim(),
      useFontAwesome,
    });
  }, [form.description, form.imageUrl, form.title, normalizedWebsiteUrl, platforms.facebook, useFontAwesome]);

  const platformCodes = useMemo(() => {
    if (!normalizedWebsiteUrl) {
      return [];
    }

    return enabledPlatforms.map((platform) => {
      const shareUrl = platform.buildUrl({
        websiteUrl: normalizedWebsiteUrl,
        title: form.title.trim(),
        description: form.description.trim(),
        message: shareMessage,
        facebookAppId: form.facebookAppId,
      });

      return {
        id: platform.id,
        label: platform.label,
        note: platform.note,
        code: buildPlatformHtml({
          platform,
          shareUrl,
          iconOnly,
          useFontAwesome,
        }),
      };
    });
  }, [enabledPlatforms, form.description, form.facebookAppId, form.title, iconOnly, normalizedWebsiteUrl, shareMessage, useFontAwesome]);

  const canGenerate = Boolean(normalizedWebsiteUrl && enabledPlatforms.length > 0);
  const showHeadCode = Boolean(headCode);

  const updateForm = (updates: Partial<SocialShareForm>) => {
    setForm((current) => ({ ...current, ...updates }));
  };

  const togglePlatform = (platform: PlatformId) => {
    setPlatforms((current) => ({
      ...current,
      [platform]: !current[platform],
    }));
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((current) => (current === key ? null : current)), 1800);
    } catch {
      window.alert("Failed to copy to clipboard");
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.20),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(34,197,94,0.10),_transparent_28%),linear-gradient(180deg,_rgba(10,16,31,0.96),_rgba(7,10,18,0.98))] p-6 shadow-2xl">
      <div className="pointer-events-none absolute inset-0 opacity-30">
        <div className="absolute -left-24 top-10 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute right-0 top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
      </div>

      <div className="relative mb-6 flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-3 inline-flex rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-sky-100">
            Web Development
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">Social Share Builder</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
            Build share templates for articles and websites, then export per-platform HTML links with optional Open Graph and Font Awesome head code.
          </p>
        </div>

        <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/80 md:min-w-[300px]">
          <div className="flex items-center justify-between gap-4">
            <span className="text-white/55">Enabled platforms</span>
            <span className="font-medium text-white">{enabledPlatforms.length}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-white/55">Font Awesome</span>
            <span className="font-medium text-white">{useFontAwesome ? "On" : "Off"}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-white/55">Icon-only mode</span>
            <span className="font-medium text-white">{iconOnly ? "On" : "Off"}</span>
          </div>
        </div>
      </div>

      <div className="relative grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-4 rounded-2xl border border-white/10 bg-[rgba(10,15,28,0.78)] p-5 backdrop-blur-sm">
          <div>
            <h2 className="text-lg font-semibold text-white">Share details</h2>
            <p className="text-sm text-white/60">Enter the page details once, then choose the platforms and button options you want to export.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-white/75">Title</span>
              <input
                value={form.title}
                onChange={(event) => updateForm({ title: event.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-sky-300/50 focus:bg-white/10"
                placeholder="Article title or page headline"
              />
            </label>

            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-white/75">Description / summary</span>
              <textarea
                value={form.description}
                onChange={(event) => updateForm({ description: event.target.value })}
                className="min-h-28 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-sky-300/50 focus:bg-white/10"
                placeholder="Short summary that appears in the share template"
              />
            </label>

            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-white/75">Website link</span>
              <input
                value={form.websiteUrl}
                onChange={(event) => updateForm({ websiteUrl: event.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-sky-300/50 focus:bg-white/10"
                placeholder="https://example.com/article"
              />
            </label>

            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-white/75">Preview image URL <span className="text-white/40">(optional)</span></span>
              <input
                value={form.imageUrl}
                onChange={(event) => updateForm({ imageUrl: event.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-sky-300/50 focus:bg-white/10"
                placeholder="https://example.com/preview-image.jpg"
              />
            </label>

            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-white/75">Facebook App ID <span className="text-white/40">(optional, for Messenger)</span></span>
              <input
                value={form.facebookAppId}
                onChange={(event) => updateForm({ facebookAppId: event.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-sky-300/50 focus:bg-white/10"
                placeholder="123456789012345"
              />
            </label>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-white/45">Platform toggles</h3>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {PLATFORM_CONFIGS.map((platform) => {
                const active = platforms[platform.id];

                return (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => togglePlatform(platform.id)}
                    className={`rounded-2xl border px-4 py-4 text-left transition ${
                      active
                        ? "border-sky-300/40 bg-sky-400/15 text-white"
                        : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold">{platform.label}</div>
                        <div className="text-xs opacity-70">{platform.id === "messenger" ? "Template share dialog" : "Share template"}</div>
                      </div>
                      <div className="flex h-10 w-10 items-center justify-center rounded-full text-lg text-white" style={{ backgroundColor: platform.color }}>
                        {platform.label[0]}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/75 md:grid-cols-2">
            <label className="flex items-center justify-between gap-4">
              <span>Use FontAwesome social icons</span>
              <input
                type="checkbox"
                checked={useFontAwesome}
                onChange={(event) => setUseFontAwesome(event.target.checked)}
                className="h-5 w-5 cursor-pointer accent-sky-400"
              />
            </label>
            <label className="flex items-center justify-between gap-4">
              <span>Make Buttons Icon Only</span>
              <input
                type="checkbox"
                checked={iconOnly}
                onChange={(event) => setIconOnly(event.target.checked)}
                className="h-5 w-5 cursor-pointer accent-sky-400"
              />
            </label>
          </div>

          <div className={`rounded-2xl border p-4 text-sm ${canGenerate ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-50" : "border-amber-400/20 bg-amber-400/10 text-amber-50"}`}>
            {canGenerate
              ? "Ready to export. The modal will include one copy box per enabled platform, plus head code for Open Graph or Font Awesome when needed."
              : "Add a valid website link and enable at least one platform before generating output."}
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            disabled={!canGenerate}
            className="w-full rounded-2xl bg-sky-500 px-5 py-4 text-base font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Generate Social Share Buttons
          </button>
        </section>

        <section className="space-y-4 rounded-2xl border border-white/10 bg-[rgba(10,15,28,0.78)] p-5 backdrop-blur-sm">
          <div>
            <h2 className="text-lg font-semibold text-white">Preview summary</h2>
            <p className="text-sm text-white/60">A quick read of the share message and the head code that will be emitted.</p>
          </div>

          <div className="space-y-3 rounded-2xl border border-white/10 bg-[#07101f] p-4">
            <div className="text-sm font-medium text-white/70">Share message</div>
            <div className="whitespace-pre-wrap rounded-xl border border-white/10 bg-black/20 p-4 text-sm leading-6 text-white/85">
              {shareMessage || "Your title and description will appear here."}
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-white/10 bg-[#07101f] p-4">
            <div className="text-sm font-medium text-white/70">Selected platforms</div>
            <div className="flex flex-wrap gap-2">
              {enabledPlatforms.map((platform) => (
                <span key={platform.id} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-white/75">
                  {platform.label}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-white/10 bg-[#07101f] p-4 text-sm text-white/75">
            <div className="font-medium text-white/70">Output rules</div>
            <ul className="space-y-2 leading-6 text-white/70">
              <li>• Facebook, LinkedIn, X, WhatsApp, Telegram, and Messenger are generated as share links.</li>
              <li>• Open Graph head code appears when Facebook is enabled.</li>
              <li>• Font Awesome head code and icon markup appear when that toggle is on.</li>
              <li>• Icon-only mode is most useful when Font Awesome is enabled.</li>
            </ul>
          </div>
        </section>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 md:p-6" onClick={() => setModalOpen(false)}>
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-3xl border border-white/15 bg-[rgba(9,14,25,0.98)] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <h2 className="text-2xl font-bold text-white">Generated Share Output</h2>
                <p className="mt-2 text-sm text-white/60">Copy the relevant box for each platform or grab the head code for your page.</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Close
              </button>
            </div>

            <div className="space-y-4">
              {showHeadCode && (
                <div className="rounded-2xl border border-white/10 bg-[#07101f] p-4">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium text-white/75">Head code</div>
                      <div className="text-xs text-white/45">Open Graph metadata and Font Awesome stylesheet if enabled.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(headCode, "head")}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10"
                    >
                      {copiedKey === "head" ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <textarea
                    readOnly
                    value={headCode}
                    className="min-h-40 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 font-mono text-xs text-white/90 outline-none"
                    placeholder="Head code appears here when Facebook or Font Awesome is enabled"
                  />
                </div>
              )}

              {platformCodes.map((platform) => (
                <div key={platform.id} className="rounded-2xl border border-white/10 bg-[#07101f] p-4">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium text-white/75">{platform.label} HTML</div>
                      <div className="text-xs text-white/45">Share link template with optional Font Awesome icon markup.</div>
                      {platform.note && <div className="text-xs text-amber-200/90">{platform.note}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(platform.code, platform.id)}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10"
                    >
                      {copiedKey === platform.id ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <textarea
                    readOnly
                    value={platform.code}
                    className="min-h-28 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 font-mono text-xs text-white/90 outline-none"
                    placeholder={`Generated ${platform.label} output will appear here`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}