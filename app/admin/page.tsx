"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import styles from "./Admin.module.css";
import Logo from "@/app/components/Logo";
import OverviewTab from "./OverviewTab";
import GrowthTab, { type AdminOverview } from "./GrowthTab";
import UsersTab from "./UsersTab";
import EmailsTab from "./EmailsTab";
import ColdEmailTab from "./ColdEmailTab";
import SupportTab from "./SupportTab";
import RetentionTab from "./RetentionTab";
import CitiesTab from "./CitiesTab";
import ReferralsTab from "./ReferralsTab";
import OffersTab from "./OffersTab";
import SeoTab from "./SeoTab";
import JourneysTab from "./JourneysTab";

type AdminTab =
  | "growth"
  | "cold-email"
  | "overview"
  | "users"
  | "retention"
  | "seo"
  | "emails"
  | "cities"
  | "referrals"
  | "offers"
  | "support"
  | "journeys";

const MAIN_TABS: { key: AdminTab; label: string }[] = [
  { key: "growth", label: "Growth" },
  { key: "users", label: "Users" },
  { key: "retention", label: "Retention" },
  { key: "seo", label: "SEO" },
  { key: "emails", label: "Emails" },
  { key: "journeys", label: "Journeys" },
];
const MORE_TABS: { key: AdminTab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "cold-email", label: "Cold outreach" },
  { key: "cities", label: "Cities" },
  { key: "referrals", label: "Referrals" },
  { key: "offers", label: "Offers" },
  { key: "support", label: "Support" },
];

function pillStyle(active: boolean): React.CSSProperties {
  return {
    padding: "10px 16px",
    background: active ? "var(--uf-green)" : "var(--uf-card)",
    border: "none",
    borderRadius: "var(--uf-r-pill)",
    minHeight: 44,
    color: active ? "var(--uf-card)" : "var(--uf-ink-2)",
    fontWeight: 700,
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "inherit",
  };
}

export default function AdminPage() {
  const [status, setStatus] = useState<"checking" | "denied" | "ok">(
    "checking",
  );
  const [token, setToken] = useState<string | null>(null);
  // The access check already loads the overview numbers; pass them down
  // instead of fetching the same route again in each tab.
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<AdminTab>("growth");

  // The session/email check here is UX only — every /api/admin/* route
  // independently re-verifies the caller against ADMIN_EMAILS server-side
  // (see lib/admin-auth.ts). This just avoids flashing the page contents
  // at someone who's logged in but not an admin.
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        window.location.href = "/login?next=/admin";
        return;
      }
      setToken(session.access_token);
      try {
        const res = await fetch("/api/admin/overview", {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (res.ok) setOverview(await res.json());
        setStatus(res.ok ? "ok" : "denied");
      } catch {
        setStatus("denied");
      }
    });
  }, []);

  if (status === "checking")
    return <Centered>Checking access&hellip;</Centered>;
  if (status === "denied")
    return <Centered>You don&apos;t have access to this page.</Centered>;

  return (
    <div
      className={styles.root}
      style={{
        minHeight: "100vh",
        background: "var(--uf-ground)",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: tab === "journeys" ? 1600 : 1100,
          margin: "0 auto",
          padding: "32px 24px 80px",
        }}
      >
        <div style={{ marginBottom: 24 }}>
          <Logo variant="auto" size={30} />
        </div>
        <h1
          style={{
            fontSize: 24,
            fontWeight: 800,
            color: "var(--uf-ink)",
            margin: "0 0 4px",
          }}
        >
          UntilFire Admin
        </h1>
        <p
          style={{ color: "var(--uf-ink-2)", fontSize: 14, margin: "0 0 24px" }}
        >
          Operations, users, and email &mdash; internal only.
        </p>

        <nav
          style={{
            display: "flex",
            gap: 6,
            marginBottom: 24,
            borderBottom: "1px solid var(--uf-border)",
            flexWrap: "wrap",
          }}
        >
          {MAIN_TABS.map((t) => (
            <button
              key={t.key}
              aria-current={tab === t.key ? "page" : undefined}
              onClick={() => setTab(t.key)}
              style={pillStyle(tab === t.key)}
            >
              {t.label}
            </button>
          ))}
          <select
            aria-label="More tabs"
            value={MORE_TABS.some((t) => t.key === tab) ? tab : ""}
            onChange={(e) => e.target.value && setTab(e.target.value as AdminTab)}
            style={{
              ...pillStyle(MORE_TABS.some((t) => t.key === tab)),
              appearance: "auto",
              paddingRight: 12,
            }}
          >
            <option value="" disabled>
              More &#9662;
            </option>
            {MORE_TABS.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </nav>

        {token && tab === "growth" && (
          <GrowthTab token={token} overview={overview} />
        )}
        {token && tab === "overview" && (
          <OverviewTab token={token} initial={overview} />
        )}
        {token && tab === "users" && <UsersTab token={token} />}
        {token && tab === "retention" && <RetentionTab token={token} />}
        {token && tab === "seo" && <SeoTab token={token} />}
        {token && tab === "emails" && <EmailsTab token={token} />}
        {token && tab === "cold-email" && <ColdEmailTab token={token} />}
        {token && tab === "cities" && <CitiesTab token={token} />}
        {token && tab === "referrals" && <ReferralsTab token={token} />}
        {token && tab === "offers" && <OffersTab token={token} />}
        {token && tab === "support" && <SupportTab token={token} />}
        {token && tab === "journeys" && <JourneysTab />}
      </div>
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        color: "var(--uf-ink-2)",
      }}
    >
      {children}
    </div>
  );
}
