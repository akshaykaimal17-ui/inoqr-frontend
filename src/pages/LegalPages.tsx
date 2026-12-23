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
            "When you sign in with Google or GitHub, the backend receives your name, email address, profile picture URL and which provider you used. It uses these to identify your account and sessions.",
            "For dynamic QR codes we store the name you give them, their destination URL, folder assignments and short slugs. Static QR payloads you create in the browser are not uploaded to the backend.",
          ],
        },
        {
          heading: "Scan analytics",
          body: [
            "When someone opens a dynamic short link, the backend records an anonymous scan timestamp tied to that QR code. It does not store visitor IP addresses, user agents or tracking identifiers.",
            "Repeated scans of the same short link from the same client within 10 seconds are deduplicated, so scan counts can be lower than the number of rapid repeat opens. The deduplication key is held in server memory only.",
          ],
        },
        {
          heading: "What stays in your browser",
          body: [
            "Your theme preference is saved in this browser's local storage and does not follow you to another device. Dynamic QR designs (patterns, colors, eyes, logo) are stored on the backend with your account. Static QR payloads are not saved by us.",
          ],
        },
        {
          heading: "Deletion and retention",
          body: [
            "Deleting a QR code removes it and its scan history. Deleting a folder also deletes the QR codes inside it and their scan history. Deleting your account removes your account, sessions, folders, QR codes and scans.",
          ],
        },
        {
          heading: "Sharing",
          body: [
            "We do not sell your data. Authentication is handled by Google or GitHub under their own privacy policies, and your QR destinations are followed by visitors' browsers when they scan a code.",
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
            "INOQR lets you generate static QR codes locally and, with an account, create dynamic short links that redirect to a destination you control. You are responsible for the content behind every link you create.",
            "Dynamic short links can be retargeted by changing their destination in My QRs. Deleting a code or an account will stop its short link from working.",
          ],
        },
        {
          heading: "Acceptable use",
          body: [
            "Do not use INOQR for phishing, malware, fraud, harassment, illegal content or to mislead people about where a QR code leads. Do not abuse the service or attempt to interfere with its operation.",
            "We may remove links or suspend accounts that violate these terms or put the service at risk.",
          ],
        },
        {
          heading: "Availability",
          body: [
            "The service is provided as-is, without guarantees of uptime or that a printed code will work indefinitely. Keep exports of codes you rely on, and review your links periodically.",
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
          heading: "Cookies we use",
          body: [
            "We use a small essential cookie to keep you signed in and to keep your account secure. It is set only when you sign in and is removed when you sign out.",
            "During sign-in with Google or GitHub, a temporary cookie helps complete the sign-in safely.",
          ],
        },
        {
          heading: "Saved preferences",
          body: [
            "Your theme preference is saved on your own device. Dynamic QR styles are stored on the backend with your account. None of these are used to track you across other websites.",
          ],
        },
        {
          heading: "No tracking cookies",
          body: [
            "We do not use advertising or marketing cookies.",
          ],
        },
        {
          heading: "Your choices",
          body: [
            "You can clear cookies for this site in your browser settings at any time. If you block the essential cookie, signing in won't work, but you can still create static QR codes.",
          ],
        },
      ]}
    />
  );
}
