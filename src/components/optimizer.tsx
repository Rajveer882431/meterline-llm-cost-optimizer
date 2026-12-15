"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Bot, Check, LoaderCircle, Sparkles } from "lucide-react";
import { providerModels } from "@/lib/models";
import { providers, type Provider, type WorkloadLine } from "@/lib/types";

const emptyLine = (): WorkloadLine => ({
  id: crypto.randomUUID(),
  provider: "OpenAI",
  model: "gpt-6.3-astra",
  requestsPerMonth: 40_000,
  inputTokens: 2_000,
  outputTokens: 400,
  taskType: "chat",
  qualityRequirement: "good",
  repeatedPrefixShare: 0.6,
  batchEligibleShare: 0,
});

const STORAGE_KEY = "meterline-workload";

export default function Optimizer() {
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [lines, setLines] = useState<WorkloadLine[]>([emptyLine()]);
  const [inferred, setInferred] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as WorkloadLine[];
        queueMicrotask(() => {
          setLines(parsed);
          hydrated.current = true;
        });
      } catch {
        localStorage.removeItem(STORAGE_KEY);
        hydrated.current = true;
      }
    } else {
      hydrated.current = true;
    }
  }, []);

  useEffect(() => {
    if (hydrated.current) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines((current) => current.map((line) => line.id === id ? { ...line, ...patch } : line));
  }

  async function extract() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const payload = await response.json() as {
        lines?: Array<WorkloadLine & { inferredFields: string[] }>;
        error?: string;
        fallback?: boolean;
      };
      if (!response.ok || !payload.lines) throw new Error(payload.error ?? "Extraction failed");
      const next = payload.lines.map((line) => ({
        ...line,
        id: crypto.randomUUID(),
      }));
      setLines(next);
      setInferred(Object.fromEntries(next.map((line, index) => [
        line.id,
        payload.lines?.[index]?.inferredFields ?? [],
      ])));
      setMessage("Review the inferred values below before calculating.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "AI extraction failed. Continue manually.");
    } finally {
      setBusy(false);
    }
  }

  async function calculate() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lines),
      });
      const payload = await response.json() as { id?: string; error?: string };
      if (!response.ok || !payload.id) throw new Error(payload.error ?? "Could not calculate report");
      router.push(`/report/${payload.id}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not calculate report.");
      setBusy(false);
    }
  }

  return (
    <main>
      <nav className="nav">
        <a className="brand" href="#"><span><Sparkles size={18} /></span>meterline</a>
        <a href="#how">How it works</a>
      </nav>

      <section className="hero">
        <div className="eyebrow"><span /> FREE LLM COST ANALYSIS</div>
        <h1>Stop overpaying for<br /><em>every LLM request.</em></h1>
        <p>Find the cheapest models, caching, batch and routing opportunities in your stack—without risking quality.</p>
        <div className="trust"><span><Check size={14} /> No signup to start</span><span><Check size={14} /> Results in seconds</span><span><Check size={14} /> 100% deterministic pricing</span></div>
      </section>

      <section className="workspace" id="analyze">
        <div className="step">
          <div className="step-number">1</div>
          <div>
            <h2>Describe your workload</h2>
            <p>Tell us about your models, volume and jobs in plain English.</p>
          </div>
        </div>
        <div className="ai-box">
          <label htmlFor="description"><Bot size={18} /> Or describe it naturally</label>
          <textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={4000}
            placeholder={"We run a support bot on GPT-4o, about 40k chats a month, with a long system prompt. We also tag 200k tickets nightly with Claude Haiku."}
          />
          <div className="ai-footer">
            <span>{description.length}/4,000</span>
            <button className="button secondary" disabled={busy || description.trim().length < 20} onClick={extract}>
              {busy ? <LoaderCircle className="spin" size={16} /> : <Sparkles size={16} />}
              Extract workload
            </button>
          </div>
        </div>

        <div className="step">
          <div className="step-number">2</div>
          <div>
            <h2>Review workload lines</h2>
            <p>Check or edit every value. AI-inferred fields are marked.</p>
          </div>
        </div>
        {message && <div className="notice" role="status">{message}</div>}

        {lines.map((line, index) => (
          <div className="line-card" key={line.id}>
            <div className="line-head">
              <strong>Workload {index + 1}</strong>
              {lines.length > 1 && <button className="text-button" onClick={() => setLines((all) => all.filter((item) => item.id !== line.id))}>Remove</button>}
            </div>
            <div className="grid">
              <Field label="Provider" inferred={inferred[line.id]?.includes("provider")}>
                <select value={line.provider} onChange={(event) => {
                  const provider = event.target.value as Provider;
                  updateLine(line.id, { provider, model: providerModels(provider)[0]?.id ?? "" });
                }}>
                  {providers.map((provider) => <option key={provider}>{provider}</option>)}
                </select>
              </Field>
              <Field label="Model" inferred={inferred[line.id]?.includes("model")}>
                <select value={line.model} onChange={(event) => updateLine(line.id, { model: event.target.value })}>
                  {providerModels(line.provider).map((model) => <option value={model.id} key={model.id}>{model.label}</option>)}
                </select>
              </Field>
              <Field label="Requests / month" inferred={inferred[line.id]?.includes("requestsPerMonth")}>
                <input type="number" min={1} value={line.requestsPerMonth} onChange={(event) => updateLine(line.id, { requestsPerMonth: Number(event.target.value) })} />
              </Field>
              <Field label="Input tokens / request" inferred={inferred[line.id]?.includes("inputTokens")}>
                <input type="number" min={1} value={line.inputTokens} onChange={(event) => updateLine(line.id, { inputTokens: Number(event.target.value) })} />
              </Field>
              <Field label="Output tokens / request" inferred={inferred[line.id]?.includes("outputTokens")}>
                <input type="number" min={1} value={line.outputTokens} onChange={(event) => updateLine(line.id, { outputTokens: Number(event.target.value) })} />
              </Field>
              <Field label="Task" inferred={inferred[line.id]?.includes("taskType")}>
                <select value={line.taskType} onChange={(event) => updateLine(line.id, { taskType: event.target.value as WorkloadLine["taskType"] })}>
                  <option value="chat">Chat</option><option value="classification">Classification / extraction</option><option value="summarization">Summarization</option><option value="code">Code generation</option><option value="rag">RAG / Q&A</option><option value="agentic">Agentic / multi-step</option>
                </select>
              </Field>
              <Field label="Quality" inferred={inferred[line.id]?.includes("qualityRequirement")}>
                <select value={line.qualityRequirement} onChange={(event) => updateLine(line.id, { qualityRequirement: event.target.value as WorkloadLine["qualityRequirement"] })}>
                  <option value="frontier">Must stay frontier</option><option value="good">Good enough is fine</option><option value="cheap">Cheapest that works</option>
                </select>
              </Field>
              <Field label="Repeated prefix" inferred={inferred[line.id]?.includes("repeatedPrefixShare")}>
                <div className="range-row"><input type="range" min={0} max={1} step={0.05} value={line.repeatedPrefixShare} onChange={(event) => updateLine(line.id, { repeatedPrefixShare: Number(event.target.value) })} /><b>{Math.round(line.repeatedPrefixShare * 100)}%</b></div>
              </Field>
              <Field label="Batch eligible" inferred={inferred[line.id]?.includes("batchEligibleShare")}>
                <div className="range-row"><input type="range" min={0} max={1} step={0.05} value={line.batchEligibleShare} onChange={(event) => updateLine(line.id, { batchEligibleShare: Number(event.target.value) })} /><b>{Math.round(line.batchEligibleShare * 100)}%</b></div>
              </Field>
            </div>
          </div>
        ))}

        <button className="add" onClick={() => setLines((all) => [...all, emptyLine()])}>+ Add another workload</button>
        <div className="calculate">
          <div><strong>Ready to see your savings?</strong><span>We calculate every lever in a fixed, non-overlapping order.</span></div>
          <button className="button primary" disabled={busy || lines.length === 0} onClick={calculate}>
            Calculate savings <ArrowRight size={18} />
          </button>
        </div>
      </section>

      <section className="how" id="how">
        <p>HOW IT WORKS</p>
        <h2>A clear answer, not another dashboard.</h2>
        <div className="how-grid">
          <article><b>01</b><h3>Describe</h3><p>Paste a workload description or enter exact usage numbers.</p></article>
          <article><b>02</b><h3>Compare</h3><p>We apply quality tiers and published provider prices.</p></article>
          <article><b>03</b><h3>Optimize</h3><p>Get a shareable report with every savings lever explained.</p></article>
        </div>
      </section>
      <footer><span>meterline</span><p>Smarter model routing. Less wasted spend.</p></footer>
    </main>
  );
}

function Field({ label, inferred, children }: { label: string; inferred?: boolean; children: React.ReactNode }) {
  return <label className="field"><span>{label}{inferred && <mark>AI inferred</mark>}</span>{children}</label>;
}
