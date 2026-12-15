import { ImageResponse } from "next/og";
import { getReport } from "@/lib/database";

export const runtime = "edge";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const stored = await getReport(id);
  if (!stored) return new Response("Not found", { status: 404 });
  const savings = stored.report.monthlySavings;
  return new ImageResponse(
    (
      <div style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column",
        justifyContent: "space-between", background: "#102b25", color: "white",
        padding: "70px 80px", fontFamily: "sans-serif",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 700 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: "#c9f43d" }} />
          meterline
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ color: "#c9f43d", fontSize: 28, letterSpacing: 3 }}>MONTHLY SAVINGS FOUND</div>
          <div style={{ fontSize: 116, fontWeight: 800, letterSpacing: -6 }}>
            ${Math.round(savings).toLocaleString()}
          </div>
          <div style={{ color: "#bacac5", fontSize: 34 }}>
            ${Math.round(stored.report.annualSavings).toLocaleString()} potential annual savings
          </div>
        </div>
        <div style={{ color: "#bacac5", fontSize: 24 }}>LLM Cost Optimization Report</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
