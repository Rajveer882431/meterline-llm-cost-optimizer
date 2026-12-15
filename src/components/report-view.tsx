"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Mail, Sparkles } from "lucide-react";
import { getModel, tierLabel } from "@/lib/models";
import type { CostReport } from "@/lib/types";

const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

export default function ReportView({ reportId, report }: { reportId: string; report: CostReport }) {
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadStatus, setLeadStatus] = useState("");
  const [copied, setCopied] = useState(false);
  const totalLever = Object.values(report.leverSavings).reduce((sum, value) => sum + value, 0);
  const savingsPercent = report.currentMonthlyCost > 0
    ? Math.round((report.monthlySavings / report.currentMonthlyCost) * 100)
    : 0;

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  async function submitLead(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setLeadStatus("Saving...");
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reportId,
        email: data.get("email"),
        company: data.get("company") || undefined,
        role: data.get("role") || undefined,
        spendBand: data.get("spendBand") || undefined,
        consent: true,
      }),
    });
    setLeadStatus(response.ok ? "Report sent. Check your inbox." : "Could not save your request.");
  }

  return (
    <main className="report-page">
      <nav className="nav">
        <Link className="brand" href="/"><span><Sparkles size={18} /></span>meterline</Link>
        <button className="share-button" onClick={copyLink}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Copied" : "Share report"}</button>
      </nav>

      <section className="report-hero">
        <div className="eyebrow"><span /> YOUR OPTIMIZATION REPORT</div>
        <h1>Potential savings:<br /><em>{money(report.monthlySavings)} / month</em></h1>
        <p>That is {money(report.annualSavings)} per year. We applied every lever in a fixed order so savings never overlap.</p>
        <div className="summary-grid">
          <article><span>Current spend</span><strong>{money(report.currentMonthlyCost)}</strong><small>per month</small></article>
          <article className="highlight"><span>Optimized spend</span><strong>{money(report.optimizedMonthlyCost)}</strong><small>per month</small></article>
          <article><span>Annual savings</span><strong>{money(report.annualSavings)}</strong><small>at current volume</small></article>
        </div>
      </section>

      {report.monthlySavings > 1000 ? (
        <section className="meterline-banner">
          <div><span>METERLINE ROUTING</span><h2>Capture more of this savings automatically.</h2><p>Meterline can route each request to the cheapest model that meets its quality tier.</p></div>
          <button onClick={() => setLeadOpen(true)}>Talk to Meterline <ArrowRight size={18} /></button>
        </section>
      ) : report.monthlySavings < 50 ? (
        <section className="honest-banner"><strong>Your stack is already close to efficient.</strong><p>We found no invented savings. Get a price-drop alert instead.</p><button onClick={() => setLeadOpen(true)}>Alert me on price changes</button></section>
      ) : null}

      <section className="report-section">
        <div className="section-heading"><p>WORKLOAD BREAKDOWN</p><h2>Where your savings come from</h2></div>
        {report.lines.map((line, index) => {
          const current = getModel(line.input.model);
          return (
            <article className="result-card" key={line.input.id}>
              <div className="result-title"><span>{index + 1}</span><div><strong>{current?.label ?? line.input.model}</strong><small>{line.input.requestsPerMonth.toLocaleString()} requests/month · {line.input.taskType}</small></div><b>{money(line.savings)} saved</b></div>
              <div className="model-flow">
                <div><small>CURRENT</small><strong>{current?.label}</strong><span>{money(line.currentCost)}/mo</span></div>
                <ArrowRight />
                <div><small>RECOMMENDED</small><strong>{line.recommendedModel.label}</strong><span>{money(line.optimizedCost)}/mo</span></div>
              </div>
              <p className="reason">{line.reason}</p>
              <div className="alternatives">
                <h3>Top model options</h3>
                {[line.recommendedModel, ...line.alternatives].slice(0, 3).map((model) => (
                  <div key={model.id}><span>{model.label}<small>{tierLabel(model.tier)}</small></span><b>{money(model.inputPerMillion)} / 1M input</b><em>{model.tier <= 2 ? "Higher quality" : "Lower cost"}</em></div>
                ))}
              </div>
            </article>
          );
        })}
      </section>

      <section className="report-section lever-section">
        <div className="section-heading"><p>SAVINGS LEVERS</p><h2>Applied in this order</h2></div>
        <div className="lever-layout">
          <div className="bars">
            {[
              ["Downgrade", report.leverSavings.downgrade],
              ["Caching", report.leverSavings.caching],
              ["Batch", report.leverSavings.batch],
              ["Routing", report.leverSavings.routing],
              ["Committed", report.leverSavings.committed],
            ].map(([label, value]) => (
              <div className="bar-row" key={label as string}>
                <span>{label}</span><div><i style={{ width: `${totalLever ? (Number(value) / totalLever) * 100 : 0}%` }} /></div><b>{money(Number(value))}</b>
              </div>
            ))}
          </div>
          <ol>
            <li><b>1. Downgrade</b><span>Choose the cheapest model meeting the required tier.</span></li>
            <li><b>2. Caching</b><span>Cache repeated prefixes only on the recommended model.</span></li>
            <li><b>3. Batch</b><span>Discount only the stated 24-hour eligible share.</span></li>
            <li><b>4. Routing</b><span>Send 35% of easy requests to a smaller model.</span></li>
            <li><b>5. Capacity</b><span>Apply the assumed 20% committed-use discount last.</span></li>
          </ol>
        </div>
        <p className="disclaimer">Savings are estimates from published list prices. Actual cost can vary by context length, usage tier, and provider billing.</p>
      </section>

      <section className="save-section">
        <div><Mail size={26} /><h2>Save this report</h2><p>Get a link by email. We ask only after you see the result.</p></div>
        <button onClick={() => setLeadOpen(true)}>Email me this report <ArrowRight size={18} /></button>
      </section>

      {leadOpen && (
        <div className="modal-backdrop" onClick={() => setLeadOpen(false)}>
          <form className="modal" onSubmit={submitLead} onClick={(event) => event.stopPropagation()}>
            <button type="button" className="close" onClick={() => setLeadOpen(false)}>×</button>
            <p>YOUR REPORT</p><h2>Send it to your inbox</h2>
            <label>Email *<input required type="email" name="email" placeholder="you@company.com" /></label>
            <div className="modal-grid"><label>Company<input name="company" /></label><label>Role<input name="role" /></label></div>
            <label>Monthly LLM spend<select name="spendBand"><option value="">Select a range</option><option value="under-1k">Under $1k</option><option value="1k-10k">$1k–$10k</option><option value="10k-100k">$10k–$100k</option><option value="over-100k">$100k+</option></select></label>
            <button className="button primary" type="submit">Send report <ArrowRight size={17} /></button>
            <small>{leadStatus || "Your public report never includes email or company details."}</small>
          </form>
        </div>
      )}
      <footer><span>meterline</span><p>{savingsPercent}% lower monthly spend estimated.</p></footer>
    </main>
  );
}
