"use client";

import { useState } from "react";

export default function AngleMiner() {
  const [input, setInput] = useState("");
  const [category, setCategory] = useState("");
  const [angles, setAngles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeAngle, setActiveAngle] = useState(null);
  const [copied, setCopied] = useState(null);

  const analyze = async () => {
    if (!input.trim() || !category.trim()) return;
    setLoading(true);
    setError("");
    setAngles([]);
    setActiveAngle(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, comments: input }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(`API error ${response.status}: ${errData?.error || "Unknown error"}`);
      }

      const data = await response.json();
      setAngles(data.angles);
      setActiveAngle(0);
    } catch (err) {
      setError(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyHook = (hook, idx) => {
    navigator.clipboard.writeText(hook);
    setCopied(idx);
    setTimeout(() => setCopied(null), 1500);
  };

  const exportAll = () => {
    const text = angles.map((a, i) =>
      `## ANGLE ${String(i + 1).padStart(2, "0")}\n**${a.name}**\n\nCore Insight: ${a.insight}\n\nCustomer Thought: "${a.customerThought}"\n\nHook Examples:\n${a.hooks.map(h => `- "${h}"`).join("\n")}`
    ).join("\n\n---\n\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${category.replace(/\s+/g, "-").toLowerCase()}-ad-angles.txt`;
    a.click();
  };

  const canAnalyze = input.trim() && category.trim();

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#e8e4dc", fontFamily: "'Georgia', serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,400&family=DM+Mono:wght@400;500&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .header { border-bottom: 1px solid #2a2a2a; padding: 28px 48px; display: flex; justify-content: space-between; align-items: flex-end; }
        .logo { font-family: 'Playfair Display', serif; font-size: 26px; font-weight: 700; letter-spacing: -0.5px; color: #f5f0e8; }
        .logo span { font-style: italic; font-weight: 400; color: #c9a96e; }
        .tagline { font-family: 'DM Mono', monospace; font-size: 11px; color: #555; letter-spacing: 2px; text-transform: uppercase; }
        .main { display: grid; grid-template-columns: 1fr 1fr; min-height: calc(100vh - 85px); }
        .left-panel { border-right: 1px solid #1e1e1e; padding: 36px 48px; display: flex; flex-direction: column; gap: 18px; }
        .right-panel { padding: 36px 48px; display: flex; flex-direction: column; gap: 22px; }
        .panel-label { font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: 3px; text-transform: uppercase; color: #555; margin-bottom: 4px; }
        .category-input { width: 100%; background: #111; border: 1px solid #2a2a2a; border-radius: 4px; color: #f0ece4; font-family: 'DM Sans', sans-serif; font-size: 14px; padding: 12px 16px; outline: none; transition: border-color 0.2s; }
        .category-input:focus { border-color: #c9a96e; }
        .category-input::placeholder { color: #333; }
        .category-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
        .chip { background: transparent; border: 1px solid #222; color: #444; padding: 5px 12px; font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: 1px; cursor: pointer; border-radius: 20px; transition: all 0.15s; }
        .chip:hover { border-color: #c9a96e; color: #c9a96e; }
        .textarea { flex: 1; min-height: 260px; background: #111; border: 1px solid #2a2a2a; border-radius: 4px; color: #c8c4bc; font-family: 'DM Sans', sans-serif; font-size: 14px; line-height: 1.7; padding: 18px; resize: none; outline: none; transition: border-color 0.2s; }
        .textarea:focus { border-color: #c9a96e; }
        .textarea::placeholder { color: #333; }
        .analyze-btn { background: #c9a96e; color: #0a0a0a; border: none; padding: 14px 32px; font-family: 'DM Mono', monospace; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; cursor: pointer; border-radius: 3px; transition: all 0.2s; font-weight: 500; }
        .analyze-btn:hover:not(:disabled) { background: #d4b87a; }
        .analyze-btn:disabled { background: #1e1e1e; color: #444; cursor: not-allowed; }
        .loading-state { display: flex; align-items: center; gap: 12px; color: #555; font-family: 'DM Mono', monospace; font-size: 12px; letter-spacing: 1px; }
        .spinner { width: 16px; height: 16px; border: 2px solid #2a2a2a; border-top-color: #c9a96e; border-radius: 50%; animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .angles-header { display: flex; justify-content: space-between; align-items: center; }
        .export-btn { background: transparent; border: 1px solid #2a2a2a; color: #666; padding: 8px 16px; font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; cursor: pointer; border-radius: 3px; transition: all 0.2s; }
        .export-btn:hover { border-color: #c9a96e; color: #c9a96e; }
        .angle-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
        .angle-tab { background: transparent; border: 1px solid #2a2a2a; color: #555; padding: 6px 14px; font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: 1px; cursor: pointer; border-radius: 2px; transition: all 0.2s; }
        .angle-tab:hover { border-color: #444; color: #888; }
        .angle-tab.active { border-color: #c9a96e; color: #c9a96e; background: rgba(201,169,110,0.05); }
        .angle-card { background: #111; border: 1px solid #1e1e1e; border-radius: 4px; padding: 26px; flex: 1; animation: fadeIn 0.3s ease; overflow-y: auto; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        .angle-number { font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: 3px; color: #c9a96e; text-transform: uppercase; margin-bottom: 6px; }
        .angle-name { font-family: 'Playfair Display', serif; font-size: 21px; font-weight: 700; color: #f5f0e8; line-height: 1.3; margin-bottom: 18px; }
        .section-label { font-family: 'DM Mono', monospace; font-size: 9px; letter-spacing: 3px; text-transform: uppercase; color: #444; margin-bottom: 8px; }
        .insight-text { font-family: 'DM Sans', sans-serif; font-size: 13px; line-height: 1.7; color: #888; margin-bottom: 18px; padding-bottom: 18px; border-bottom: 1px solid #1e1e1e; }
        .customer-thought { font-family: 'Playfair Display', serif; font-style: italic; font-size: 14px; line-height: 1.8; color: #b8b4ac; margin-bottom: 22px; padding: 14px; background: #0d0d0d; border-left: 2px solid #c9a96e; border-radius: 0 3px 3px 0; }
        .hooks-list { display: flex; flex-direction: column; gap: 10px; }
        .hook-item { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 12px 14px; background: #0d0d0d; border: 1px solid #1e1e1e; border-radius: 3px; transition: border-color 0.2s; }
        .hook-item:hover { border-color: #2a2a2a; }
        .hook-text { font-family: 'DM Sans', sans-serif; font-size: 13px; line-height: 1.6; color: #c8c4bc; flex: 1; }
        .copy-btn { background: transparent; border: 1px solid #2a2a2a; color: #555; padding: 4px 10px; font-family: 'DM Mono', monospace; font-size: 9px; letter-spacing: 1px; cursor: pointer; border-radius: 2px; white-space: nowrap; transition: all 0.15s; flex-shrink: 0; }
        .copy-btn:hover { border-color: #c9a96e; color: #c9a96e; }
        .copy-btn.copied { border-color: #5a9e6f; color: #5a9e6f; }
        .empty-state { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; color: #333; text-align: center; }
        .empty-icon { font-size: 38px; opacity: 0.3; }
        .empty-title { font-family: 'Playfair Display', serif; font-size: 19px; color: #333; }
        .empty-sub { font-family: 'DM Sans', sans-serif; font-size: 13px; color: #2a2a2a; max-width: 260px; line-height: 1.6; }
        .error-msg { font-family: 'DM Mono', monospace; font-size: 11px; color: #8b4040; padding: 12px; background: rgba(139,64,64,0.08); border: 1px solid rgba(139,64,64,0.2); border-radius: 3px; }
        .divider { height: 1px; background: #1a1a1a; }
      `}</style>

      <div className="header">
        <div>
          <div className="logo">Angle<span>Miner</span></div>
          <div className="tagline" style={{ marginTop: "6px" }}>Customer Voice → Ad Intelligence</div>
        </div>
        <div className="tagline">Powered by Claude</div>
      </div>

      <div className="main">
        <div className="left-panel">
          <div>
            <div className="panel-label">Product Category</div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#444", marginTop: "4px", marginBottom: "10px" }}>
              What type of product are these comments about?
            </div>
            <input
              className="category-input"
              placeholder="e.g. Under-eye skincare, Hair loss supplements, Pet food..."
              value={category}
              onChange={e => setCategory(e.target.value)}
            />
            <div className="category-chips">
              {["Skincare", "Hair Care", "Supplements", "Fitness", "Pet Products", "Weight Loss"].map(c => (
                <button key={c} className="chip" onClick={() => setCategory(c)}>{c}</button>
              ))}
            </div>
          </div>

          <div className="divider" />

          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "10px" }}>
            <div>
              <div className="panel-label">Raw Customer Voice</div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#444", marginTop: "4px" }}>
                Paste comments, reviews, Reddit threads — anything in their words
              </div>
            </div>
            <textarea
              className="textarea"
              placeholder={"Paste raw customer comments here...\n\nExamples:\n— TikTok comments on competitor videos\n— Amazon 3-star reviews\n— Reddit posts\n— YouTube comment sections\n\nThe messier and more raw, the better."}
              value={input}
              onChange={e => setInput(e.target.value)}
            />
          </div>

          {error && <div className="error-msg">{error}</div>}

          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              Analyzing customer language...
            </div>
          ) : (
            <button className="analyze-btn" onClick={analyze} disabled={!canAnalyze}>
              {!category.trim() ? "Enter a category first →" : !input.trim() ? "Paste comments first →" : "Extract Ad Angles →"}
            </button>
          )}
        </div>

        <div className="right-panel">
          {angles.length > 0 ? (
            <>
              <div className="angles-header">
                <div>
                  <div className="panel-label">Ad Angles — {category}</div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#444", marginTop: "4px" }}>
                    {angles.length} angles extracted
                  </div>
                </div>
                <button className="export-btn" onClick={exportAll}>Export All ↓</button>
              </div>

              <div className="angle-tabs">
                {angles.map((a, i) => (
                  <button key={i} className={`angle-tab ${activeAngle === i ? "active" : ""}`} onClick={() => setActiveAngle(i)}>
                    {String(i + 1).padStart(2, "0")}
                  </button>
                ))}
              </div>

              {activeAngle !== null && angles[activeAngle] && (
                <div className="angle-card">
                  <div className="angle-number">Angle {String(activeAngle + 1).padStart(2, "0")}</div>
                  <div className="angle-name">{angles[activeAngle].name}</div>
                  <div className="section-label">Core Insight</div>
                  <div className="insight-text">{angles[activeAngle].insight}</div>
                  <div className="section-label">Customer Thought</div>
                  <div className="customer-thought">"{angles[activeAngle].customerThought}"</div>
                  <div className="section-label" style={{ marginBottom: "12px" }}>Hook Examples</div>
                  <div className="hooks-list">
                    {angles[activeAngle].hooks.map((hook, i) => (
                      <div key={i} className="hook-item">
                        <div className="hook-text">"{hook}"</div>
                        <button className={`copy-btn ${copied === i ? "copied" : ""}`} onClick={() => copyHook(hook, i)}>
                          {copied === i ? "Copied" : "Copy"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">◈</div>
              <div className="empty-title">No angles yet</div>
              <div className="empty-sub">Pick a category, paste raw customer comments on the left, and click Extract</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
