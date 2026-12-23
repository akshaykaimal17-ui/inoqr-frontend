import { ArrowUpRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { Contributor } from "../../data/contributors";

function GitHubIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.51 11.51 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.26 5.67.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.65-1.85 3.4-1.85 3.63 0 4.3 2.39 4.3 5.5v6.24ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function SocialLink({ label, href, icon }: { label: string; href: string; icon?: ReactNode }) {
  if (!href) {
    return <span className="inline-flex items-center gap-1.5 text-faint">{icon}{label}</span>;
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group/link inline-flex items-center gap-1.5 text-muted transition-colors hover:text-accent"
    >
      {icon}
      {label}
      <ArrowUpRight
        size={13}
        className="transition-transform duration-fast group-hover/link:translate-x-px group-hover/link:-translate-y-px"
      />
    </a>
  );
}

function Avatar({ contributor }: { contributor: Contributor }) {
  const [src, setSrc] = useState(
    `https://github.com/${contributor.githubUser}.png?size=96`,
  );
  const [failed, setFailed] = useState(false);
  const initials = contributor.name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (failed) {
    return (
      <span
        aria-hidden
        className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-hairline bg-canvas-soft text-[13px] font-bold text-muted"
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={contributor.name}
      width={48}
      height={48}
      loading="lazy"
      onError={() => {
        if (src === contributor.avatarFallback) setFailed(true);
        else setSrc(contributor.avatarFallback);
      }}
      className="h-12 w-12 shrink-0 rounded-full border border-hairline bg-canvas-soft object-cover"
    />
  );
}

export function ContributorRow({ contributor }: { contributor: Contributor }) {
  return (
    <div className="group border-t border-hairline py-6 last:border-b">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex items-center gap-4 transition-transform duration-base group-hover:translate-x-1">
          <Avatar contributor={contributor} />
          <div>
            <p className="font-display text-[24px] font-normal leading-tight tracking-tight text-ink">
              {contributor.name}
            </p>
            <p className="mt-1 text-[15px] font-medium text-muted">{contributor.role}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] font-semibold sm:justify-end">
          <SocialLink label="Portfolio" href={contributor.portfolio} />
          <SocialLink label="GitHub" href={contributor.github} icon={<GitHubIcon />} />
          <SocialLink label="LinkedIn" href={contributor.linkedin} icon={<LinkedInIcon />} />
        </div>
      </div>
    </div>
  );
}
