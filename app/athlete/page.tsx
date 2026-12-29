import type { Metadata } from "next";
import Link from "next/link";
import {
  ATHLETE, CAPACITIES, LOCKER_SPORT_ANCHORS, SKI_RECORD, SPORT_FAMILIES,
} from "@/src/data/athleteProfile";

export const metadata: Metadata = {
  title: "Athlete",
  description:
    "Sid's athletic profile: six capacities with evidence, the tracked ski record, and the sport families behind the Locker Room.",
  alternates: {canonical: "/athlete"},
  openGraph: {
    title: "Athlete | Sids Neural Net",
    description: ATHLETE.identityLine,
    url: "/athlete",
  },
};

const records = [
  {value: `${SKI_RECORD.totals.topMph} mph`, label: "Top speed — Northstar · Mar 11"},
  {value: "20,014 ft", label: "Biggest vertical day — Northstar · Mar 11"},
  {value: `${SKI_RECORD.totals.verticalFt.toLocaleString()} ft`,
   label: `Tracked vertical — ${SKI_RECORD.totals.days} days · ${SKI_RECORD.totals.runs} runs · ${SKI_RECORD.totals.miles} mi`},
  {value: String(SKI_RECORD.totals.mountains), label: "Mountains — Palisades · Alpine · Heavenly · Northstar"},
];
const maxVertical = Math.max(...SKI_RECORD.days.map((d) => d.verticalFt));

export default function AthletePage() {
  return (
    <main style={{
      background: "#0a0e14", color: "#e8edf2", minHeight: "100vh",
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
    }}>
      <div style={{maxWidth: 800, margin: "0 auto", padding: "60px 24px 80px"}}>
        <p style={{fontSize: 11, letterSpacing: ".18em", textTransform: "uppercase", color: "#67e8f9", margin: 0}}>
          Athlete
        </p>
        <h1 style={{fontSize: 52, fontWeight: 300, margin: "10px 0 6px"}}>{ATHLETE.name}</h1>
        <p style={{fontSize: 19, lineHeight: 1.5, color: "#aeb9c6", margin: 0}}>
          {ATHLETE.identityLine}
        </p>
        <p style={{fontSize: 13, lineHeight: 1.6, color: "#7d8a99"}}>
          Current quest: {ATHLETE.quest}
        </p>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          gap: 12, margin: "34px 0 6px",
        }}>
          {records.map((r) => (
            <div key={r.label} style={{borderTop: "1px solid #ffffff2a", paddingTop: 12}}>
              <b style={{fontSize: 27, fontWeight: 300, display: "block"}}>{r.value}</b>
              <span style={{fontSize: 10, letterSpacing: ".12em", textTransform: "uppercase", color: "#7d8a99", lineHeight: 1.5, display: "block", marginTop: 5}}>
                {r.label}
              </span>
            </div>
          ))}
        </div>

        <h2 style={{fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", color: "#67e8f9", margin: "52px 0 6px"}}>
          Ski — proof, by mountain
        </h2>
        <p style={{color: "#7d8a99", fontSize: 13, lineHeight: 1.6, margin: "0 0 18px"}}>
          {SKI_RECORD.scope}. Bar = vertical descended.{" "}
          <Link href="/photography/ski" style={{color: "#67e8f9"}}>Ski highlights →</Link>
        </p>
        {SKI_RECORD.days.map((d) => (
          <div key={d.date + d.resort} style={{
            display: "grid", gridTemplateColumns: "118px 1fr auto", gap: 14,
            alignItems: "center", padding: "14px 0", borderTop: "1px solid #ffffff17",
          }}>
            <div style={{fontSize: 12, color: "#7d8a99"}}>{d.date}</div>
            <div>
              <div style={{fontSize: 16}}>
                {d.resort}
                {d.tag && (
                  <span style={{
                    border: "1px solid #67e8f955", color: "#a5f3fc", borderRadius: 999,
                    padding: "2px 8px", fontSize: 10, marginLeft: 8, verticalAlign: 2,
                  }}>{d.tag}</span>
                )}
              </div>
              <div style={{fontSize: 12, color: "#93a1b3", marginTop: 4, lineHeight: 1.6}}>{d.meta}</div>
              <div style={{height: 3, background: "#ffffff14", marginTop: 9, borderRadius: 2}}>
                <div style={{
                  height: "100%", borderRadius: 2,
                  width: `${Math.round(d.verticalFt / maxVertical * 100)}%`,
                  background: "linear-gradient(90deg,#22d3ee,#f87171)",
                }} />
              </div>
            </div>
            <div style={{textAlign: "right"}}>
              <b style={{fontSize: 21, fontWeight: 300}}>{d.topMph}</b>
              <span style={{display: "block", fontSize: 9, letterSpacing: ".14em", textTransform: "uppercase", color: "#7d8a99", marginTop: 3}}>
                mph top
              </span>
            </div>
          </div>
        ))}

        <h2 style={{fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", color: "#67e8f9", margin: "52px 0 6px"}}>
          Capacities
        </h2>
        <p style={{color: "#7d8a99", fontSize: 13, lineHeight: 1.6, margin: "0 0 18px"}}>
          Dots are evidence strength, not scores — how well each capacity is
          actually documented, updated {ATHLETE.updated}.
        </p>
        {CAPACITIES.map((c) => (
          <div key={c.id} style={{
            display: "grid", gridTemplateColumns: "140px 90px 1fr", gap: 12,
            padding: "12px 0", borderTop: "1px solid #ffffff17", fontSize: 14,
          }}>
            <div>
              {c.label}
              <div style={{fontSize: 11, color: "#7d8a99", lineHeight: 1.5, marginTop: 3}}>{c.definition}</div>
            </div>
            <div style={{color: "#67e8f9", letterSpacing: 3}} aria-label={`evidence ${c.evidence} of 5`}>
              {"●".repeat(c.evidence)}<span style={{color: "#334155"}}>{"●".repeat(5 - c.evidence)}</span>
            </div>
            <div style={{color: "#93a1b3", lineHeight: 1.5}}>{c.proof}</div>
          </div>
        ))}

        <h2 style={{fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", color: "#67e8f9", margin: "52px 0 6px"}}>
          Sport families
        </h2>
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12,
        }}>
          {SPORT_FAMILIES.map((f) => (
            <div key={f.label} style={{border: "1px solid #ffffff1c", borderRadius: 12, padding: 14}}>
              <b style={{fontSize: 14}}>{f.label}</b>
              <p style={{fontSize: 12, color: "#93a1b3", lineHeight: 1.6, margin: "7px 0 0"}}>
                {f.sports.join(" · ")}
              </p>
            </div>
          ))}
        </div>

        {LOCKER_SPORT_ANCHORS.map((id) => (
          <span key={id} id={`sport-${id}`} />
        ))}

        <nav style={{display: "flex", gap: 22, flexWrap: "wrap", fontSize: 13, marginTop: 40}}>
          <Link href="/world?bunker=locker-room" style={{color: "#67e8f9"}}>Locker Room in iLand →</Link>
          <Link href="/photography/ski" style={{color: "#67e8f9"}}>Ski highlights</Link>
          <Link href="/photography/marine" style={{color: "#67e8f9"}}>Marine encounters</Link>
          <Link href="/life" style={{color: "#67e8f9"}}>Life</Link>
        </nav>
      </div>
    </main>
  );
}
