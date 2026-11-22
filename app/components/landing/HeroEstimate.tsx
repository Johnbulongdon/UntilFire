"use client";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import MoneyField from "@/components/ui/MoneyField";
import { quickFreedom } from "@/lib/quick-freedom";
import e from "./HeroEstimate.module.css";

export type HeroAmounts = { income: number; expenses: number; invested: number };

const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

/**
 * The calculator above the fold: three numbers in, the freedom year out as you
 * type, from the same maths as the full result (lib/quick-freedom). "See my
 * full plan" carries the numbers into the questions, so nobody types twice.
 */
export default function HeroEstimate({
  onContinue,
  buttonClass,
}: {
  onContinue: (amounts: HeroAmounts | null) => void;
  buttonClass: string;
}) {
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState("");
  const [invested, setInvested] = useState("");
  const inc = Number(income), exp = Number(expenses), inv = Number(invested || 0);
  const ready = inc > 0 && exp > 0 && Number.isFinite(inv);
  const r = ready ? quickFreedom({ monthlyIncome: inc, monthlySpending: exp, invested: inv }) : null;
  const fields: [string, string, string, (v: string) => void][] = [
    ["Income", "Take-home a month", income, setIncome],
    ["Expenses", "Spending a month", expenses, setExpenses],
    ["Saved and invested", "Total today, optional", invested, setInvested],
  ];
  return (
    <div className={e.card}>
      <div className={e.fields}>
        {fields.map(([label, hint, value, change]) => (
          <label key={label} className={e.field}>
            <span>{label}</span>
            <span className={e.input}>
              <span aria-hidden="true">$</span>
              <MoneyField label={`${label} in US dollars`} value={value} onChange={change} placeholder="0" />
            </span>
            <small>{hint}</small>
          </label>
        ))}
      </div>
      <div className={e.result} role="status" aria-live="polite" aria-atomic="true">
        <span>Work could become optional in</span>
        <strong data-empty={!r || undefined}>{!r ? "Your year" : r.years === 0 ? "Now" : (r.year ?? "Not at this pace")}</strong>
        <small>
          {!r
            ? "Add your income and expenses to see your year."
            : r.years === null
              ? exp >= inc
                ? "Expenses are at or above income. Your full plan shows a first move."
                : "Not within 65 years at this pace. Your full plan shows a first move."
              : `Target ${money(r.target)} · ${Math.round(r.savingsRate * 100)}% of income saved`}
        </small>
      </div>
      <button
        type="button"
        className={`${buttonClass} ${e.cta}`}
        onClick={() => onContinue(ready ? { income: inc, expenses: exp, invested: inv } : null)}
      >
        {ready ? "See my full plan" : "Find my freedom date"} <ArrowRight size={17} aria-hidden="true" />
      </button>
      <p className={e.note}>Estimate, not advice: 25× yearly expenses, long-run returns after inflation.</p>
    </div>
  );
}
