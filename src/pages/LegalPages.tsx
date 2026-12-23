import { MotionReveal } from "../components/motion/MotionReveal";

interface Section {
  heading: string;
  body: string[];
}

function LegalPage({
  eyebrow,
  title,
  updated,
  sections,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  sections: Section[];
}) {
  return (
    <div className="shell py-10 md:py-14">
      <MotionReveal>
        <p className="mono-label text-[11px] font-medium text-faint">{eyebrow}</p>
        <h1 className="mt-3 font-display text-[36px] font-normal leading-[1.0] tracking-tight text-ink md:text-[46px]">
          {title}
        </h1>
        <p className="mt-3 text-[13px] text-faint">Last updated: {updated}</p>
      </MotionReveal>

      <div className="mt-8 max-w-[760px] space-y-4">
        {sections.map((s) => (
          <section key={s.heading} className="card p-6">
            <h2 className="text-[16px] font-bold tracking-tight text-ink">{s.heading}</h2>
            <div className="mt-3 space-y-3 text-[14px] leading-relaxed text-muted">
              {s.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

const UPDATED = "December 2026";

export function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated={UPDATED}
      sections={[
        {
          heading: "What we receive from your account",
          body: [
            "When you sign in with Google or GitHub, the backend receives your name, email address, profile picture URL and which provider you used. It uses these to identify your account and active sessions.",
            "For dynamic QR codes, we store the name you give them, their destination URL, folder assignments, short slugs, design settings (patterns, colors, eyes, logo choices) and any custom center logo images you upload (hosted in S3-compatible object storage). Static QR payloads you create in the browser are never uploaded to the backend.",
          ],
        },
        {
          heading: "Scan analytics and server logs",
          body: [
            "When someone opens a dynamic short link, the backend records only an anonymous scan timestamp tied to that QR code. Analytics do not store visitor IP addresses, user agents or tracking identifiers.",
            "Repeated scans of the same short link from the same client within 10 seconds are deduplicated using an in-memory key only, so scan counts can be lower than rapid repeat opens.",
            "Separately, standard web-server and reverse-proxy logs may temporarily record request metadata (such as IP address and timestamp) for security and rate limiting.",
          ],
        },
        {
          heading: "What stays in your browser",
          body: [
            "Only your light/dark theme preference is saved in this browser's local storage. Dynamic QR designs and uploaded logos are saved to your account on the backend and sync across devices, while static QR history is not persisted.",
          ],
        },
        {
          heading: "Deletion and retention",
          body: [
            "Deleting a QR code removes the code, its scan history and any associated uploaded logo file from object storage. Deleting a folder removes the QR codes inside it along with their scan history and uploaded logos. Deleting your account removes your account, sessions, folders, QR codes, scans and uploaded logos. Routine backups may retain deleted records briefly until they expire automatically.",
          ],
        },
        {
          heading: "Sharing and contact",
          body: [
            "We do not sell your data. Authentication is handled by Google or GitHub under their own privacy policies, and your QR destinations are followed by visitors' browsers when they scan a code.",
            "INOQR is operated by Inovus Labs. For privacy or data-deletion inquiries, contact hello+inoqr@inovuslabs.org.",
          ],
        },
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      updated={UPDATED}
      sections={[
        {
          heading: "The service",
          body: [
            "INOQR is operated by Inovus Labs. It lets you generate static QR codes locally in your browser and, with an account, create dynamic QR codes backed by editable short links.",
            "You are responsible for every destination URL you create and must have the legal right to upload any custom logo images. By uploading a logo, you grant Inovus Labs permission to store and serve it as part of your QR codes. Deleting a code or an account stops its short link from working.",
          ],
        },
        {
          heading: "Acceptable use",
          body: [
            "Do not use INOQR for phishing, malware, fraud, harassment, illegal or infringing content, or to mislead people about where a QR code leads. Do not abuse the service or attempt to interfere with its operation.",
            "We may remove links or suspend accounts that violate these terms or put the service at risk. Report abuse to hello+inoqr@inovuslabs.org.",
          ],
        },
        {
          heading: "Availability and liability",
          body: [
            "The service is provided as-is, without guarantees of uptime or that a printed code will work indefinitely. Keep exports of codes you rely on and review your links periodically.",
            "To the extent permitted by law, Inovus Labs is not liable for indirect or consequential damages, or losses arising from broken links, downtime or printed materials.",
          ],
        },
        {
          heading: "Changes",
          body: [
            "These terms may be updated as the service evolves. Continued use of INOQR after an update means you accept the revised terms.",
          ],
        },
      ]}
    />
  );
}

export function CookiePolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Cookie Policy"
      updated={UPDATED}
      sections={[
        {
          heading: "Essential cookies we use",
          body: [
            "We use a single essential HttpOnly session cookie (valid for up to 7 days) to keep you signed in and protect your account. It is set only when you sign in and is cleared when you sign out or delete your account.",
            "During sign-in with Google or GitHub, a temporary session cookie is used solely to complete the OAuth handshake safely.",
          ],
        },
        {
          heading: "Local preferences",
          body: [
            "Only your light/dark theme preference is saved in browser local storage. Dynamic QR designs are stored in your account on the backend, and static QR history is not saved.",
          ],
        },
        {
          heading: "No tracking cookies",
          body: [
            "We do not use advertising, analytics or marketing cookies.",
          ],
        },
        {
          heading: "Your choices",
          body: [
            "You can clear cookies for this site in your browser settings at any time. Blocking essential cookies disables signing in, though static QR generation continues to work.",
          ],
        },
      ]}
    />
  );
}
