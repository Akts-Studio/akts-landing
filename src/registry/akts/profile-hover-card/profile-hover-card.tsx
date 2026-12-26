"use client";
import * as React from "react";
import { BadgeCheck, Check, Globe, Plus } from "lucide-react";
import { cn } from "@/registry/akts/lib/cn";
import { useControllable } from "@/registry/akts/lib/controllable";

export interface ProfileStat {
  label: string;
  value: number;
}

export interface ProfileSocial {
  /** Which mark to draw. website uses a globe. */
  kind: "github" | "x" | "linkedin" | "website";
  href: string;
  /** Accessible name; defaults to the service name. */
  label?: string;
}

export interface ProfileHoverCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  surface?: "liquid" | "card" | "dark";
  name?: string;
  handle?: string;
  avatar?: string;
  bio?: React.ReactNode;
  verified?: boolean;
  stats?: ProfileStat[];
  /** Social links shown as a row of round buttons under the bio. Pass [] to hide them. */
  socials?: ProfileSocial[];
  following?: boolean;
  defaultFollowing?: boolean;
  onFollowingChange?: (following: boolean) => void;
  /** Hide the follow button, e.g. on your own profile. */
  followable?: boolean;
  /**
   * How the card appears. rise: lifts in, then its rows follow one after another ·
   * cascade: only the rows come in one by one · none: no entrance.
   */
  entrance?: "rise" | "cascade" | "none";
  /**
   * card: the card is always shown · hover: a real hover card — only `trigger` (by default the
   * @handle) is shown inline, and the card opens under it on hover, focus or tap.
   */
  mode?: "card" | "hover";
  /** Inline content that opens the card in hover mode. Defaults to the @handle. */
  trigger?: React.ReactNode;
  locale?: string;
  labels?: { follow?: string; following?: string; verified?: string; links?: string };
}

const initialsOf = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

const SOCIALS: ProfileSocial[] = [
  { kind: "github", href: "https://github.com/" },
  { kind: "x", href: "https://x.com/" },
  { kind: "linkedin", href: "https://www.linkedin.com/" },
  { kind: "website", href: "https://ui.akts.tr" },
];

const NAMES: Record<ProfileSocial["kind"], string> = { github: "GitHub", x: "X", linkedin: "LinkedIn", website: "Website" };

// Single-colour marks (Simple Icons, CC0), drawn in currentColor so they follow the theme.
const PATHS: Record<Exclude<ProfileSocial["kind"], "website">, string> = {
  github:
    "M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3",
  x: "M14.23 10.16 22.98 0h-2.07l-7.6 8.82L7.25 0H.26l9.17 13.34L.26 24h2.07l8.02-9.32L16.75 24h6.99zm-2.84 3.3-.93-1.33L3.08 1.56h3.18l5.97 8.53.93 1.33 7.75 11.09h-3.18z",
  linkedin:
    "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z",
};

function SocialMark({ kind }: { kind: ProfileSocial["kind"] }) {
  if (kind === "website") return <Globe className="akts-profcard-mark" strokeWidth={1.9} aria-hidden="true" />;
  return (
    <svg className="akts-profcard-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={PATHS[kind]} />
    </svg>
  );
}

/** Profile summary card: avatar, name, verified mark, handle, bio, stats, social links and a follow toggle. */
export function ProfileHoverCard({
  surface = "liquid",
  name = "Eymen Aktaş",
  handle = "eymenaktas",
  avatar,
  bio = "Founder of Akts Studio. Liquid glass interfaces and 120 fps motion design.",
  verified = true,
  stats = [{ label: "followers", value: 14200 }, { label: "components", value: 268 }],
  socials = SOCIALS,
  following,
  defaultFollowing = false,
  onFollowingChange,
  followable = true,
  entrance = "rise",
  mode = "card",
  trigger: triggerProp,
  locale,
  labels,
  className,
  ...rest
}: ProfileHoverCardProps) {
  const trigger = mode === "hover" ? (triggerProp ?? `@${handle.replace(/^@/, "")}`) : null;
  const L = { follow: "Follow", following: "Following", verified: "Verified", links: "Links", ...labels };
  const [on, setOn] = useControllable(following, defaultFollowing, onFollowingChange);
  const nf = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const [open, setOpen] = React.useState(false);
  const timer = React.useRef<number | undefined>(undefined);
  const id = React.useId();
  React.useEffect(() => () => clearTimeout(timer.current), []);

  let row = 0;
  const step = () => ({ ["--i" as string]: row++ }) as React.CSSProperties;

  const card = (
    <div
      data-slot="profile-hover-card"
      data-surface={surface}
      data-entrance={entrance}
      data-floating={trigger ? "" : undefined}
      id={trigger ? id : undefined}
      role={trigger ? "dialog" : undefined}
      aria-label={trigger ? name : undefined}
      className={cn("akts-profcard", !trigger && className)}
      {...(trigger ? {} : rest)}
    >
      <div className="akts-profcard-top" style={step()}>
        <span className="akts-profcard-av" aria-hidden={!avatar}>
          {avatar ? <img src={avatar} alt={name} /> : initialsOf(name)}
        </span>
        {followable && (
          <button type="button" className="akts-profcard-follow" aria-pressed={on} data-on={on || undefined} onClick={() => setOn((f) => !f)}>
            <span className="akts-profcard-ic" aria-hidden="true" key={on ? "on" : "off"}>
              {on ? <Check className="size-3.5" strokeWidth={2.6} /> : <Plus className="size-3.5" strokeWidth={2.4} />}
            </span>
            <span className="akts-profcard-lbl" key={on ? "l-on" : "l-off"}>{on ? L.following : L.follow}</span>
          </button>
        )}
      </div>
      <div className="akts-profcard-name" style={step()}>
        <strong>{name}</strong>
        {verified && <BadgeCheck className="akts-profcard-badge size-4 text-[var(--akts-primary)]" role="img" aria-label={L.verified} />}
      </div>
      {handle && <span className="akts-profcard-handle" style={step()}>@{handle.replace(/^@/, "")}</span>}
      {bio && <p style={step()}>{bio}</p>}
      {stats.length > 0 && (
        <div className="akts-profcard-stats" style={step()}>
          {stats.map((s) => (
            <span key={s.label}><b>{nf.format(s.value)}</b> {s.label}</span>
          ))}
        </div>
      )}
      {socials.length > 0 && (
        <nav className="akts-profcard-social" aria-label={L.links} style={step()}>
          {socials.map((s, i) => (
            <a key={s.kind + s.href} href={s.href} target="_blank" rel="noreferrer noopener" aria-label={s.label ?? NAMES[s.kind]} title={s.label ?? NAMES[s.kind]} data-kind={s.kind} style={{ ["--j" as string]: i } as React.CSSProperties}>
              <SocialMark kind={s.kind} />
            </a>
          ))}
        </nav>
      )}
    </div>
  );

  if (!trigger) return card;

  const show = () => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(true), 180); };
  const hide = () => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(false), 160); };

  return (
    <span
      className={cn("akts-profcard-anchor", className)}
      onPointerEnter={show}
      onPointerLeave={hide}
      onFocus={show}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) hide(); }}
      onKeyDown={(e) => { if (e.key === "Escape") { clearTimeout(timer.current); setOpen(false); } }}
      {...(rest as React.HTMLAttributes<HTMLSpanElement>)}
    >
      <button type="button" className="akts-profcard-trigger" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => { clearTimeout(timer.current); setOpen((o) => !o); }}>
        {trigger}
      </button>
      {open && card}
    </span>
  );
}
