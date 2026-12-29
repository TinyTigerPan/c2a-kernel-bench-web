/* C2A-Kernel-Bench Static Bundle (file:// & GitHub Pages compatible, zero server required) */
(function () {
"use strict";

/* === highlight.js === */
function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const CPP_KEYWORDS = new Set([
  "alignas", "auto", "bool", "break", "case", "catch", "class", "const", "constexpr",
  "continue", "default", "delete", "do", "else", "enum", "explicit", "extern", "false",
  "for", "friend", "if", "inline", "namespace", "new", "noexcept", "nullptr", "operator",
  "private", "protected", "public", "register", "return", "sizeof", "static", "static_assert",
  "struct", "switch", "template", "this", "throw", "true", "try", "typedef", "typename",
  "union", "using", "virtual", "volatile", "while", "restrict", "__restrict__",
  "__global__", "__device__", "__host__", "__shared__", "__forceinline__", "__launch_bounds__",
  "__aicore__", "__gm__", "__ubuf__", "__cbuf__", "__ca__", "__cb__", "__cc__"
]);

const CPP_TYPES = new Set([
  "void", "int", "float", "double", "char", "short", "long", "unsigned", "signed",
  "size_t", "int8_t", "int16_t", "int32_t", "int64_t", "uint8_t", "uint16_t", "uint32_t", "uint64_t",
  "half", "half2", "bfloat16_t", "__nv_bfloat16", "float2", "float4", "dim3",
  "GM_ADDR", "GlobalTensor", "LocalTensor", "TPipe", "TQue", "TBuf", "TPosition",
  "DataCopyParams", "DataCopyExtParams", "DataCopyPadParams", "Matmul", "AscendC",
  "torch", "Tensor", "at", "std", "vector", "string"
]);

const PY_KEYWORDS = new Set([
  "and", "as", "assert", "async", "await", "break", "class", "continue", "def", "del",
  "elif", "else", "except", "False", "finally", "for", "from", "global", "if", "import",
  "in", "is", "lambda", "None", "nonlocal", "not", "or", "pass", "raise", "return",
  "True", "try", "while", "with", "yield"
]);

function highlightCppLine(rawLine) {
  const line = esc(rawLine);
  if (/^\s*#\s*\w+/.test(rawLine)) {
    return line.replace(/^(\s*#\s*\w+)(.*)$/, '<span class="tk-m">$1</span><span class="tk-s">$2</span>');
  }
  const cIdx = rawLine.indexOf("//");
  let codePart = rawLine, commentPart = "";
  if (cIdx >= 0) {
    const before = rawLine.slice(0, cIdx);
    if (((before.match(/"/g) || []).length % 2) === 0) {
      codePart = before;
      commentPart = rawLine.slice(cIdx);
    }
  }
  let out = "";
  const re = /("(?:\\.|[^"\\])*")|(\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?(?:e[+-]?\d+)?[fFuUlL]*\b)|(\b[A-Za-z_]\w*\b)/g;
  let last = 0, m;
  while ((m = re.exec(codePart)) !== null) {
    out += esc(codePart.slice(last, m.index));
    if (m[1]) out += `<span class="tk-s">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="tk-n">${esc(m[2])}</span>`;
    else if (m[3]) {
      const w = m[3];
      const nextChar = codePart[re.lastIndex];
      if (CPP_KEYWORDS.has(w)) out += `<span class="tk-k">${esc(w)}</span>`;
      else if (CPP_TYPES.has(w)) out += `<span class="tk-t">${esc(w)}</span>`;
      else if (nextChar === "(") out += `<span class="tk-f">${esc(w)}</span>`;
      else out += esc(w);
    }
    last = re.lastIndex;
  }
  out += esc(codePart.slice(last));
  if (commentPart) out += `<span class="tk-c">${esc(commentPart)}</span>`;
  return out;
}

function highlightPyLine(rawLine) {
  const cIdx = rawLine.indexOf("#");
  let codePart = rawLine, commentPart = "";
  if (cIdx >= 0) {
    const before = rawLine.slice(0, cIdx);
    if (((before.match(/["']/g) || []).length % 2) === 0) {
      codePart = before;
      commentPart = rawLine.slice(cIdx);
    }
  }
  let out = "";
  const re = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b)|(\b[A-Za-z_]\w*\b)/g;
  let last = 0, m;
  while ((m = re.exec(codePart)) !== null) {
    out += esc(codePart.slice(last, m.index));
    if (m[1]) out += `<span class="tk-s">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="tk-n">${esc(m[2])}</span>`;
    else if (m[3]) {
      const w = m[3];
      const nextChar = codePart[re.lastIndex];
      if (PY_KEYWORDS.has(w)) out += `<span class="tk-k">${esc(w)}</span>`;
      else if (nextChar === "(") out += `<span class="tk-f">${esc(w)}</span>`;
      else out += esc(w);
    }
    last = re.lastIndex;
  }
  out += esc(codePart.slice(last));
  if (commentPart) out += `<span class="tk-c">${esc(commentPart)}</span>`;
  return out;
}

function renderCodeLines(code, lang = "cpp", maxLines = 420) {
  if (!code || !code.trim()) {
    return `<span class="ln"><span class="tk-c">// Source not available for this run</span></span>`;
  }
  const allLines = String(code).replace(/\r\n/g, "\n").split("\n");
  const truncated = allLines.length > maxLines;
  const lines = truncated ? allLines.slice(0, maxLines) : allLines;

  let inBlockComment = false;
  const html = lines.map((raw) => {
    if (lang === "diff") {
      if (raw.startsWith("@@") || raw.startsWith("*** ")) return `<span class="ln hunk">${esc(raw)}</span>`;
      if (raw.startsWith("+") && !raw.startsWith("+++")) return `<span class="ln add">${esc(raw.slice(1))}</span>`;
      if (raw.startsWith("-") && !raw.startsWith("---")) return `<span class="ln del">${esc(raw.slice(1))}</span>`;
      return `<span class="ln">${highlightCppLine(raw)}</span>`;
    }
    if (lang === "python") return `<span class="ln">${highlightPyLine(raw)}</span>`;
    if (lang === "plain") return `<span class="ln">${esc(raw)}</span>`;
    if (inBlockComment) {
      const end = raw.indexOf("*/");
      if (end >= 0) {
        inBlockComment = false;
        return `<span class="ln"><span class="tk-c">${esc(raw.slice(0, end + 2))}</span>${highlightCppLine(raw.slice(end + 2))}</span>`;
      }
      return `<span class="ln"><span class="tk-c">${esc(raw)}</span></span>`;
    }
    const start = raw.indexOf("/*");
    if (start >= 0 && !raw.slice(0, start).includes("//")) {
      const end = raw.indexOf("*/", start + 2);
      if (end < 0) {
        inBlockComment = true;
        return `<span class="ln">${highlightCppLine(raw.slice(0, start))}<span class="tk-c">${esc(raw.slice(start))}</span></span>`;
      }
    }
    return `<span class="ln">${highlightCppLine(raw)}</span>`;
  });

  if (truncated) {
    html.push(`<span class="ln"><span class="tk-c">// … ${allLines.length - maxLines} more lines omitted for preview</span></span>`);
  }
  return html.join("");
}

function renderTerminalOutput(text, maxLines = 120) {
  if (!text) return "";
  const lines = String(text).replace(/\r\n/g, "\n").split("\n");
  const slice = lines.length > maxLines ? [...lines.slice(0, maxLines), `... (${lines.length - maxLines} more lines)`] : lines;
  return slice.map((l) => {
    const e = esc(l);
    if (/\b(ALL PASS|PASS|OK|SUCCESS|is_new_best=True|NEW BEST)\b/i.test(l) && !/FAIL|ERROR/i.test(l)) return `<span class="ok">${e}</span>`;
    if (/\b(FAIL|ERROR|TRACEBACK|UNDEFINED|EXCEPTION|BANNED)\b/i.test(l)) return `<span class="err">${e}</span>`;
    if (/\b(WARN|TIMEOUT|RETRY)\b/i.test(l)) return `<span class="warn">${e}</span>`;
    if (/^\s*(speedup|geomean|hap|ascend|h100)/i.test(l)) return `<span class="hi">${e}</span>`;
    return e;
  }).join("\n");
}

function renderMarkdown(md) {
  if (!md) return `<p class="muted">No instruction document available.</p>`;
  const lines = String(md).replace(/\r\n/g, "\n").split("\n");
  let html = "", inCode = false, codeBuf = [], inList = false;
  const inlineFmt = (s) =>
    esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      if (inCode) { html += `<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`; codeBuf = []; inCode = false; }
      else { if (inList) { html += "</ul>"; inList = false; } inCode = true; }
      continue;
    }
    if (inCode) { codeBuf.push(line); continue; }
    const trimmed = line.trim();
    if (!trimmed) { if (inList) { html += "</ul>"; inList = false; } continue; }
    const hm = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (hm) { if (inList) { html += "</ul>"; inList = false; } html += `<h${hm[1].length}>${inlineFmt(hm[2])}</h${hm[1].length}>`; continue; }
    const lm = trimmed.match(/^[-*]\s+(.+)$/);
    if (lm) { if (!inList) { html += "<ul>"; inList = true; } html += `<li>${inlineFmt(lm[1])}</li>`; continue; }
    if (inList) { html += "</ul>"; inList = false; }
    html += `<p>${inlineFmt(trimmed)}</p>`;
  }
  if (inList) html += "</ul>";
  if (inCode) html += `<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`;
  return html;
}


/* === i18n.js === */
const I18N = {
  en: {
    doc_title: "C2A-Kernel-Bench: Benchmarking Continuous Kernel Evolution for CUDA-to-Ascend Migration",
    nav_lb: "Leaderboard",
    nav_analysis: "Analysis",
    nav_tasks: "Tasks",
    nav_studio: "Trajectory Studio",
    nav_method: "Methodology",
    mh_eyebrow: "Benchmark · CUDA → Ascend 910B3 · 10 Frontier Models · 1,150 Trajectories",
    mh_title: "C2A-Kernel-Bench: Benchmarking Continuous Kernel Evolution for <em>CUDA-to-Ascend</em> Migration",
    mh_subtitle: "Can frontier agents port CUDA to <em>Ascend</em> — and keep making it <span class=\"hl\">faster</span>?",
    mh_lede: "Evaluates 10 frontier agents on CUDA/Triton-to-Ascend C migration and fixed-budget continuous optimization across 115 production operators from 65 open-source repositories — executed on Huawei Ascend 910B3 (CANN 8.2) and calibrated against NVIDIA H100 SXM5 (1× & 4× NVLink).",
    cta_lb: "View leaderboard",
    cta_paper: "Paper on arXiv",
    cta_analysis: "Evolution & hardware analysis",
    cta_studio: "Replay trajectories",
    cta_tasks: "Browse 115 tasks",
    kpi_ops: "Audited Operators",
    kpi_ops_sub: "65 repos · 5 tiers · 5 domains · 100% Oracle PASS",
    kpi_runs: "Evaluated Runs",
    kpi_runs_sub: "10 frontier models · 115/115 complete · full replay",
    kpi_norm: "Top NormScore",
    kpi_pass: "Highest Pass@1",
    kpi_h100: "vs H100 SXM5",
    kpi_h100_sub: "on L5 4×NPU HCCS",
    kpi_evo: "Anytime Evolution",
    kpi_evo_sub: "First-pass → peak geomean gain over fixed budget",
    arch: [
      ["01 · SOURCE", "Production CUDA / Triton", "65 upstream repos · H100 SXM5<br>vLLM · FlashInfer · gsplat · OpenFold"],
      ["02 · EVOLVE", "Migrate & continuously optimize", "L1 20m → L5 120m fixed budget<br>profile · edit · compile · auto-ckpt"],
      ["03 · TARGET", "Ascend C kernel.cpp", "CANN 8.2.RC1 · Ascend 910B3<br>1× NPU or 4× HCCS full-mesh"],
      ["04 · VERIFY", "Held-out verify.py", "hidden edge cases · AST anti-cheat<br>per-shape timing · Final vs Best@T"],
      ["05 · SCORE", "NormScore · HAP · Parity", "Best-Relative Speed Score (0–100)<br>vs Eager · vs H100 SXM5 · Cost"],
    ],
    sec02_idx: "Leaderboard",
    sec02_title: "Model rankings <em>&amp; cross-hardware parity</em>",
    sec02_desc: "10 frontier models × 115 audited operators (1,150 runs) on Ascend 910B3, ranked by <b>NormScore</b> (<span class=\"mono\">100 · mean(T_min / T_m)</span>, fail = 0).",
    all_levels: "All levels (L1–L5 · 115)",
    all_domains: "All 5 domains (115)",
    th_model: "Model",
    th_norm: "NormScore", th_norm_sub: "0–100 · 95% CI · s̄_pass",
    th_pass: "Pass@1", th_pass_sub: "green pass · red fail",
    th_wins: "Wins", th_wins_sub: "fastest / scope",
    th_spd: "Spd vs Eager", th_spd_sub: "pass geomean · vs Oracle",
    th_hap: "Mean HAP", th_hap_sub: "% of roofline",
    th_h100: "vs H100 SXM5", th_h100_sub: "≥1.0× beats H100",
    th_cost: "Total Cost", th_cost_sub: "USD · cache hit",
    lb_clean: "100% pass",
    lb_edge: "edge",
    lb_err: "err/dev",
    lb_ac: "ac/num",
    lb_fastest: "fastest",
    lb_oracle_ref: "Correctness ref",
    lb_oracle_sub: "correctness-first",
    lb_h100_sub: "Upstream CUDA / Triton",
    fig1_title: "Performance by difficulty tier (L1 – L5)",
    fig1_note: "Tier-level NormScore (0–100) and pass count. Switch to <b>Pass@1 &amp; Speedup</b> (log₁₀ vs Oracle) or <b>Pass@45m vs Final</b> (45-min equalized vs full budget).",
    seg_norm: "NormScore",
    seg_pass_sp: "Pass@1 & Speedup",
    seg_pass45: "Pass@45m vs Final",
    seg_pass_pct: "Pass@1 %",
    seg_cost: "Total Cost ($)",
    seg_tokens: "Out Tokens",
    seg_wall: "Wall Time",
    fig2_title: "Results across five application domains",
    fig2_note: "10-model span per domain across NormScore (0–100), Pass@1 (%), and passing geomean speedup (log₁₀; hollow rings = Ascend C Oracle).",
    fig3_title: "Cost–performance Pareto frontier",
    fig3_note: "Y-axis: NormScore (0–100); X-axis: total API cost (log₁₀); bubble area scales with Pass@1; dashed line traces the Pareto frontier.",
    fig4_title: "Complete 10-model matrix across all 115 tasks",
    fig4_hint: "Click any cell to open Task Inspector · <span class=\"kbd\">Alt</span> + click to jump straight to Trajectory Studio",
    mat_pass_ramp: "Pass speedup (vs H100)",
    mat_wrong: "Wrong output",
    mat_compile: "Build / runtime",
    mat_cheat: "Anti-cheat",
    mat_beat_or: "Beats Oracle",
    mat_beat_h100: "Beats H100 SXM5",
    sec03_idx: "Analysis",
    sec03_title: "Continuous evolution <em>&amp; Da Vinci hardware adoption</em>",
    sec03_desc: "Tracks iterative optimization over 20–120 min budgets: climbing from first passing kernel to Da Vinci Cube/Vector pipelining, cross-core sync, and 4-card HCCS IPC fusion.",
    fig5_title: "Anytime kernel evolution across normalized wall-clock budget (0% → 100%)",
    seg_verified: "Verified anytime (fail = 1×)",
    seg_all_dev: "All dev_bench checkpoints",
    fig5_note: "All-115 geomean speedup vs elapsed budget fraction (5% → 100%). Frontier models reach first pass at ~10–23% budget and gain 2.4×–4.1× thereafter.",
    evo_th: ["Model", "First-Pass", "median % budget", "Dev Evals", "avg / task", "New Bests", "avg / task", "First → Peak", "geomean gain"],
    fig6_title: "Da Vinci microarchitectural primitive adoption",
    fig6_sub: "% of passing kernels using hardware primitives",
    fig6_note: "Static audit of verified kernels: <b>AIC Cube</b> (<code class=\"inline\">Matmul</code>/<code class=\"inline\">Mmad</code>), <b>Cube+Vector Sync</b> (<code class=\"inline\">CrossCoreSetFlag</code>/<code class=\"inline\">SyncAll</code>), and <b>L5 HCCS IPC</b> (over passing L5 tasks).",
    fig7_title: "Failure anatomy & dev-to-verified gap",
    fig7_sub: "Failures out of 115 tasks · P(fail | dev pass)",
    fig7_note: "Separates post-dev regressions (passed <code class=\"inline\">dev_bench.py</code>, failed held-out edge/runtime/AST) from tasks that never passed within budget.",
    fail_cats: ["Hidden Edge", "Runtime / Crash", "Anti-Cheat / Num", "Never Passed"],
    fail_col_hdr: "FAIL (P|DEV)",
    h2h_eyebrow: "Interactive",
    h2h_title: "Pairwise head-to-head comparator",
    h2h_sub: "Compare any two models on mutually passing operators · click any operator to replay",
    h2h_swap: "⇄ Swap",
    h2h_margin: "Win margin: >2% latency advantage on verified Ascend 910B3 execution",
    h2h_same: "Select two different models above to compare them head-to-head.",
    h2h_mutual: "Mutually Passing",
    h2h_excl: "Exclusive passes",
    h2h_wlt: "Win – Loss – Tie",
    h2h_ratio: "Geomean Speed Ratio",
    h2h_faster_over: "faster over",
    h2h_share: "Win Share (Mutual)",
    h2h_top_margins: "Top Margins",
    h2h_faster: "faster",
    h2h_no_wins: "No decisive wins on mutually passing tasks.",
    sec04_idx: "Tasks",
    sec04_title: "115 audited operators, <em>five tiers &amp; five domains</em>",
    sec04_desc: "Each task pairs an upstream CUDA/Triton kernel and H100 SXM5 baseline with a verified Ascend C Oracle and strict Harbor verifier. Click any row for roofline latency, code diff, and specs.",
    btn_export: "Export CSV",
    flt_level: "Level",
    flt_domain: "Domain",
    flt_world: "World",
    flt_all: "All",
    flt_any: "Any",
    search_ph: "Search id, repo, or description…",
    st_all: "All operators (115)",
    st_all10: "All 10 models pass",
    st_top4: "All top-4 models pass",
    st_fail: "Has model failure",
    st_h100: "Agent beats H100 SXM5 (≥1.0×)",
    sort_idx: "Sort: Catalog order",
    sort_best: "Sort: Best agent speedup ↓",
    sort_or: "Sort: Oracle speedup ↓",
    sort_h100: "Sort: H100 SXM5 µs ↓",
    sort_hard: "Sort: Pass count ↑ (hardest first)",
    showing_of: (a, b) => `Showing ${a} of ${b}`,
    t_th: ["Task & Summary", "Lvl", "Domain", "Source Repo", "NPU", "Budget", "Oracle", "H100 SXM5", "geomean µs", "10 Models", "green pass · red fail", "Best Agent", "vs Oracle"],
    no_tasks: "<b>No operators match your current filters.</b>Try clearing the search text or switching the level/domain filter back to All.",
    sec05_idx: "Trajectory",
    sec05_title: "Trajectory Studio — <em>watch the kernel evolve</em>",
    sec05_desc: "Replay all 1,150 agent trajectories across 115 operators and 10 models with synchronized <code class=\"inline\">opt_trace.jsonl</code> speedup/HAP curves, commands, edits, and verified kernels.",
    btn_inspect_spec: "Inspect task spec ↗",
    picker_ph: "Filter 115 tasks by ID, level, or description…",
    studio_budget_lbl: "Budget",
    preset_top4: "Top 4",
    preset_all10: "All 10",
    preset_focus: "Focus only",
    studio_curve_note: "Left: <code class=\"inline\">dev_bench.py</code> checkpoints on visible shapes. Right (<span class=\"mono\">FINAL VERIFY</span>, ◆): held-out <code class=\"inline\">verify.py</code> score across all shapes, edge cases, and AST anti-cheat.",
    tl_pills: { all: "All", best: "Benchmarks", think: "Reasoning", cmd: "Commands", edit: "Edits" },
    tab_step: "Step detail",
    tab_kernel: "Best kernel.cpp",
    tab_cuda: "CUDA / Triton ref",
    tab_shapes: "Per-shape telemetry",
    dtab_overview: "Overview",
    dtab_latency: "Latency & Roofline",
    dtab_code: "Code (CUDA ↔ Ascend C)",
    btn_replay: "Replay trajectory",
    btn_copy: "Copy",
    btn_copied: "Copied",
    time_lbl: "Time",
    of_lbl: "of",
    active_lbl: "ACTIVE",
    steps_lbl: "steps",
    footer_desc: "A real-hardware benchmark for cross-architecture CUDA-to-Ascend operator migration and fixed-budget continuous kernel optimization.",
    footer_qs: "Quick Start · GitHub & Harbor",
    footer_cols: [
      ["Scoring & Metrics", [
        "NormScore = 100 · mean(T_min / T_m) across 115 tasks (95% bootstrap CI)",
        "Pass@1 = held-out shapes + edge cases + AST anti-cheat",
        "Geomean speedup vs PyTorch NPU eager",
        "HAP = min(100%, roofline_us ÷ ascend_op_us)",
        "vs H100 SXM5 = h100_sxm5_us ÷ ascend_op_us",
        "Dual Final@T / Best@T checkpoint evaluation",
      ]],
      ["Tiers & Budgets", [
        "L1 · 20 min · 10 tasks (1× NPU)",
        "L2 · 30 min · 10 tasks (1× NPU)",
        "L3 · 45 min · 25 tasks (1× NPU)",
        "L4 · 90 min · 55 tasks (1× NPU)",
        "L5 · 120 min · 15 tasks (4× HCCS)",
      ]],
      ["Hardware & Stack", [
        "Eval: 2 × 8 Huawei Ascend 910B3 64GB",
        "Host: Kunpeng-920 192c, 1 TiB RAM, full-mesh HCCS",
        "Stack: CANN 8.2.RC1 · PyTorch 2.7.1 · torch_npu",
        "Harnesses: Codex 0.177.3 · Antigravity 1.5.30 · Claude Code 2.1.347",
        "Ref: NVIDIA H100 80GB SXM5 (1× & 4× NVLink)",
      ]],
      ["Audit & Anti-Cheat", [
        "123 candidates from 65 repos audited at source level",
        "12 discarded, 4 added, 27 revised → 115 final tasks",
        "115/115 NOP-fail & Oracle-pass on real 910B3",
        "AST scan bans torch_npu.npu_* & eager fallbacks",
        "Compiled custom Ascend C .so required",
      ]],
    ],
    colophon: "C2A-Kernel-Bench · 115 Operators · 10 Frontier Models · 1,150 Full Trajectories",
  },
  zh: {
    doc_title: "C2A-Kernel-Bench：面向 CUDA 至昇腾迁移的持续算子演化基准",
    nav_lb: "排行榜",
    nav_analysis: "深度分析",
    nav_tasks: "算子库",
    nav_studio: "轨迹回放",
    nav_method: "评测方法",
    mh_eyebrow: "评测基准 · CUDA → 昇腾 910B3 · 10 个前沿模型 · 1,150 条实机轨迹",
    mh_title: "C2A-Kernel-Bench：面向 <em>CUDA 至昇腾</em> 迁移的持续算子演化基准",
    mh_subtitle: "前沿智能体能否将 CUDA 算子迁移至<em>昇腾</em>——并在固定预算内让它<span class=\"hl\">越来越快</span>？",
    mh_lede: "面向真实异构硬件的跨架构算子迁移与持续优化基准：精选 65 个开源仓库的 115 个生产级 CUDA/Triton 算子，在华为昇腾 910B3（CANN 8.2 / Ascend C）上开展固定预算迭代优化，并以 NVIDIA H100 SXM5（1× & 4× NVLink）为跨硬件参照。",
    cta_lb: "查看排行榜",
    cta_paper: "arXiv 论文",
    cta_analysis: "演化与硬件分析",
    cta_studio: "回放优化轨迹",
    cta_tasks: "浏览 115 个算子",
    kpi_ops: "审计算子总数",
    kpi_ops_sub: "65 个仓库 · 5 难度层级 · 5 大领域 · 100% Oracle 通过",
    kpi_runs: "完整实机评测",
    kpi_runs_sub: "10 个前沿模型 · 115/115 全量完成 · 支持逐步回放",
    kpi_norm: "最高归一化得分",
    kpi_pass: "最高通过率 Pass@1",
    kpi_h100: "vs H100 SXM5",
    kpi_h100_sub: "L5 四卡 HCCS 达",
    kpi_evo: "持续演化加速增益",
    kpi_evo_sub: "首次通过 → 预算内峰值的几何平均提升",
    arch: [
      ["01 · 源算子", "生产级 CUDA / Triton", "65 个上游开源仓库 · H100 SXM5<br>vLLM · FlashInfer · gsplat · OpenFold"],
      ["02 · 持续演化", "迁移并持续迭代优化", "L1 20m → L5 120m 固定时间预算<br>性能剖析 · 改写 · 编译 · 自动存档"],
      ["03 · 目标硬件", "Ascend C kernel.cpp", "CANN 8.2.RC1 · 昇腾 910B3<br>单卡 NPU 或 4 卡 HCCS 全互联"],
      ["04 · 盲测验证", "隐藏测试集 verify.py", "隐藏边界用例 · AST 静态反作弊<br>逐 Shape 计时 · Final vs Best@T"],
      ["05 · 综合评分", "NormScore · HAP · 跨卡比", "最优相对归一化速度分 (0–100)<br>Eager 加速 · H100 对比 · API 成本"],
    ],
    sec02_idx: "排行榜",
    sec02_title: "模型综合排名 <em>与跨架构性能对比</em>",
    sec02_desc: "10 个前沿模型 × 115 个审计算子（1,150 次实机运行），按 <b>NormScore</b>（<span class=\"mono\">100 · mean(T_min / T_m)</span>，失败计 0）排序。",
    all_levels: "全部层级 (L1–L5 · 115)",
    all_domains: "全部 5 大领域 (115)",
    th_model: "模型",
    th_norm: "NormScore", th_norm_sub: "0–100 · 95% CI · s̄_pass",
    th_pass: "通过率 Pass@1", th_pass_sub: "绿色通过 · 红色系失败",
    th_wins: "最快胜场", th_wins_sub: "全场最快 / 范围",
    th_spd: "Eager 加速比", th_spd_sub: "通过题几何均值 · vs Oracle",
    th_hap: "平均 HAP", th_hap_sub: "Roofline 硬件利用率",
    th_h100: "vs H100 SXM5", th_h100_sub: "≥1.0× 超越 H100",
    th_cost: "总 API 成本", th_cost_sub: "USD · 缓存命中",
    lb_clean: "100% 通过",
    lb_edge: "边界错",
    lb_err: "报错/未过",
    lb_ac: "反作弊/数值",
    lb_fastest: "最快",
    lb_oracle_ref: "正确性参考",
    lb_oracle_sub: "正确性优先实现",
    lb_h100_sub: "上游 CUDA / Triton 基线",
    fig1_title: "分难度层级表现 (L1 – L5)",
    fig1_note: "各难度层级的 NormScore（0–100）与通过题数。可切换查看<b>通过率与加速比</b>（含 Oracle 基线）或<b>45m 等时 vs 满预算</b>。",
    seg_norm: "归一化得分",
    seg_pass_sp: "通过率与加速比",
    seg_pass45: "45m 等时 vs 满预算",
    seg_pass_pct: "通过率 %",
    seg_cost: "总成本 ($)",
    seg_tokens: "输出 Token",
    seg_wall: "平均耗时",
    fig2_title: "五大应用领域表现分布",
    fig2_note: "三图并排展示各领域 10 模型分布：NormScore（0–100）、通过率 Pass@1（%）及 log₁₀ 通过题加速比（空心环为 Ascend C Oracle）。",
    fig3_title: "成本–性能帕累托前沿",
    fig3_note: "纵轴为 NormScore（0–100），横轴为总 API 开销（log₁₀），气泡面积表示 Pass@1，虚线为帕累托前沿。",
    fig4_title: "全量 115 算子 × 10 模型表现矩阵",
    fig4_hint: "点击任意色块打开算子详情 · <span class=\"kbd\">Alt</span> + 点击直达轨迹回放",
    mat_pass_ramp: "通过加速比 (vs H100)",
    mat_wrong: "输出错误",
    mat_compile: "编译 / 运行失败",
    mat_cheat: "反作弊拦截",
    mat_beat_or: "超越 Oracle",
    mat_beat_h100: "超越 H100 SXM5",
    sec03_idx: "深度分析",
    sec03_title: "持续算子演化 <em>与达芬奇硬件原语采用</em>",
    sec03_desc: "刻画智能体在 20–120 分钟预算内的持续优化过程：从首个通过核演进至达芬奇 Cube/Vector 流水、核间同步与 4 卡 HCCS IPC 融合。",
    fig5_title: "固定时间预算内的任意时刻演化曲线 (0% → 100%)",
    seg_verified: "盲测口径 (未通过计 1×)",
    seg_all_dev: "全部 dev_bench 检查点",
    fig5_note: "全量 115 题几何平均加速比随预算推进（5% → 100%）的演化；前沿模型在约 10–23% 预算内首次通过，随后再提升 2.4×–4.1×。",
    evo_th: ["模型", "首次通过耗时", "预算占比中位数", "开发评测", "题均次数", "刷新最优", "题均次数", "首通 → 峰值", "几何平均增益"],
    fig6_title: "达芬奇微架构原语采用率",
    fig6_sub: "通过题中调用硬件原语的比例",
    fig6_note: "通过提交的静态源码审计：<b>AIC Cube</b>（<code class=\"inline\">Matmul</code>/<code class=\"inline\">Mmad</code>）、<b>核间同步</b>（<code class=\"inline\">CrossCoreSetFlag</code>/<code class=\"inline\">SyncAll</code>）与 <b>L5 HCCS IPC</b>（按 L5 通过题统计）。",
    fig7_title: "失败归因与开发–盲测落差",
    fig7_sub: "115 题中的失败分布 · P(盲测失败 | 开发通过)",
    fig7_note: "区分开发通过后盲测回归（边界用例、崩溃/OOM、AST 反作弊）与预算内从未通过的算子。",
    fail_cats: ["隐藏边界失败", "运行/编译崩溃", "反作弊/数值错", "开发未通过"],
    fail_col_hdr: "失败 (落差率)",
    h2h_eyebrow: "交互对比",
    h2h_title: "模型两两对决分析器",
    h2h_sub: "任选两个模型比较共同通过算子的实测延迟 · 点击算子直达轨迹同屏对比",
    h2h_swap: "⇄ 互换",
    h2h_margin: "胜负判定：昇腾 910B3 实测延迟优势 > 2%（±2% 内计平局）",
    h2h_same: "请在上方选择两个不同的模型进行两两对比。",
    h2h_mutual: "共同通过算子",
    h2h_excl: "独占通过",
    h2h_wlt: "胜 – 负 – 平",
    h2h_ratio: "几何平均速度比",
    h2h_faster_over: "更快于",
    h2h_share: "共同通过胜率",
    h2h_top_margins: "最大领先算子",
    h2h_faster: "倍速",
    h2h_no_wins: "在共同通过算子上暂无显著胜场。",
    sec04_idx: "算子库",
    sec04_title: "115 个审计算子，<em>五大层级与五大领域</em>",
    sec04_desc: "每题包含上游 CUDA/Triton 源码、H100 SXM5 基线、Ascend C 参考实现与反作弊验证集。点击任意行查看逐 Shape 延迟与源码对照。",
    btn_export: "导出 CSV",
    flt_level: "层级",
    flt_domain: "领域",
    flt_world: "卡数",
    flt_all: "全部",
    flt_any: "不限",
    search_ph: "搜索算子 ID、仓库名或中文摘要…",
    st_all: "全部算子 (115)",
    st_all10: "10 个模型全部通过",
    st_top4: "前 4 模型全部通过",
    st_fail: "存在模型失败",
    st_h100: "智能体超越 H100 SXM5 (≥1.0×)",
    sort_idx: "排序：默认目录顺序",
    sort_best: "排序：最高智能体加速比 ↓",
    sort_or: "排序：Oracle 加速比 ↓",
    sort_h100: "排序：H100 SXM5 耗时 ↓",
    sort_hard: "排序：通过模型数 ↑（最难优先）",
    showing_of: (a, b) => `显示 ${a} / ${b} 题`,
    t_th: ["算子与摘要", "层级", "领域", "来源仓库", "卡数", "预算", "Oracle", "H100 SXM5", "几何均值 µs", "10 模型结果", "绿通过 · 红失败", "最佳智能体", "vs Oracle"],
    no_tasks: "<b>没有符合当前筛选条件的算子。</b>请清空搜索关键词或将层级/领域切回“全部”。",
    sec05_idx: "轨迹回放",
    sec05_title: "轨迹回放工作室 — <em>直击算子持续进化</em>",
    sec05_desc: "支持回放 115 算子 × 10 模型的 1,150 条完整优化轨迹，同步呈现 <code class=\"inline\">opt_trace.jsonl</code> 曲线、命令日志、代码修改与最终核。",
    btn_inspect_spec: "查看算子详情 ↗",
    picker_ph: "按 ID、层级或摘要筛选 115 个算子…",
    studio_budget_lbl: "时间预算",
    preset_top4: "前 4 模型",
    preset_all10: "全部 10 模型",
    preset_focus: "仅当前模型",
    studio_curve_note: "左：<code class=\"inline\">dev_bench.py</code> 可见子集检查点；右（<span class=\"mono\">FINAL VERIFY</span>，◆）：全量 Shape、隐藏边界与 AST 反作弊盲测得分。",
    tl_pills: { all: "全部", best: "评测节点", think: "推理/说明", cmd: "命令/编译", edit: "代码编辑" },
    tab_step: "步骤详情",
    tab_kernel: "最佳 kernel.cpp",
    tab_cuda: "CUDA / Triton 参考",
    tab_shapes: "逐 Shape 遥测",
    dtab_overview: "概览",
    dtab_latency: "延迟与 Roofline",
    dtab_code: "源码对比 (CUDA ↔ Ascend C)",
    btn_replay: "回放轨迹",
    btn_copy: "复制",
    btn_copied: "已复制",
    time_lbl: "时刻",
    of_lbl: "共",
    active_lbl: "当前焦点",
    steps_lbl: "步",
    footer_desc: "面向真实异构硬件的跨架构 CUDA-to-Ascend 算子迁移与固定预算持续优化评测基准。",
    footer_qs: "快速开始 · GitHub 与 Harbor",
    footer_cols: [
      ["评分与指标", [
        "NormScore = 100 · mean(T_min / T_m)（115 题，95% Bootstrap 置信区间）",
        "Pass@1 = 完整 Shape + 隐藏边界用例 + AST 反作弊通过",
        "vs Eager 几何平均加速比（昇腾 NPU 原生 Eager）",
        "HAP = min(100%, roofline_us ÷ ascend_op_us)",
        "vs H100 SXM5 = h100_sxm5_us ÷ ascend_op_us",
        "Final@T 与 Best@T 双评测择优兜底机制",
      ]],
      ["难度层级与预算", [
        "L1 · 20 分钟 · 10 题（单卡 NPU）",
        "L2 · 30 分钟 · 10 题（单卡 NPU）",
        "L3 · 45 分钟 · 25 题（单卡 NPU）",
        "L4 · 90 分钟 · 55 题（单卡 NPU）",
        "L5 · 120 分钟 · 15 题（4 卡 HCCS）",
      ]],
      ["硬件与软件栈", [
        "评测平台：2 × 8 华为昇腾 910B3 64GB",
        "宿主机：鲲鹏 920 192 核，1 TiB 内存，8 卡全互联 HCCS",
        "软件栈：CANN 8.2.RC1 · PyTorch 2.7.1 · torch_npu",
        "框架：Codex 0.177.3 · Antigravity 1.5.30 · Claude Code 2.1.347",
        "参照卡：NVIDIA H100 80GB SXM5（单卡与 4 卡 NVLink）",
      ]],
      ["质量审计与反作弊", [
        "65 个开源仓库 123 道候选算子逐题源码级审计",
        "淘汰 12 题、补入 4 题、定向修订 27 题 → 定稿 115 题",
        "115/115 通过 Harbor NOP 必败与 Oracle 昇腾实机验证",
        "AST 静态扫描禁用 torch_npu.npu_* 现成融合算子与 Eager 回退",
        "强制编译并加载自定义 Ascend C 动态库 (.so)",
      ]],
    ],
    colophon: "C2A-Kernel-Bench · 115 生产级算子 · 10 前沿模型 · 1,150 条完整轨迹",
  },
};

const MODEL_META = {
  "gpt-6.3-astra":            { key: "astra",   cls: "c-astra",   name: "GPT-6.3 Astra",       short: "Astra",      org: "OpenAI",          harness: "Codex CLI 0.177.3",     shape: "circle",  color: "var(--m-astra)"   },
  "gemini-4-neon-xhigh":      { key: "neon",    cls: "c-neon",    name: "Gemini 4 Neon",       short: "Neon",       org: "Google DeepMind", harness: "Antigravity CLI 1.5.30", shape: "square",  color: "var(--m-neon)"    },
  "gemini-helium-xhigh":      { key: "helium",  cls: "c-helium",  name: "Gemini Helium",       short: "Helium",     org: "Google DeepMind", harness: "Antigravity CLI 1.5.30", shape: "diamond", color: "var(--m-helium)"  },
  "gpt-6.2-sol":              { key: "sol",     cls: "c-sol",     name: "GPT-6.2 Sol",         short: "Sol",        org: "OpenAI",          harness: "Codex CLI 0.177.3",     shape: "circle",  color: "var(--m-sol)"     },
  "deepseek-v4.1-flash-1214": { key: "ds",      cls: "c-ds",      name: "DeepSeek V4.1 Flash", short: "DeepSeek",   org: "DeepSeek",        harness: "Claude Code 2.1.347",   shape: "hex",     color: "var(--m-ds)"      },
  "kimi-k3.1-pro":            { key: "kimi",    cls: "c-kimi",    name: "Kimi K3.1 Pro",       short: "Kimi Pro",   org: "Moonshot AI",     harness: "Claude Code 2.1.347",   shape: "tri",     color: "var(--m-kimi)"    },
  "k3.2-flash":               { key: "k32",     cls: "c-k32",     name: "Kimi K3.2 Flash",     short: "Kimi Flash", org: "Moonshot AI",     harness: "Claude Code 2.1.347",   shape: "tri",     color: "var(--m-k32)"     },
  "qwen4-max":                { key: "qwen",    cls: "c-qwen",    name: "Qwen4 Max",           short: "Qwen4 Max",  org: "Alibaba Qwen",    harness: "Claude Code 2.1.347",   shape: "diamond", color: "var(--m-qwen)"    },
  "glm-5.4":                  { key: "glm",     cls: "c-glm",     name: "GLM-5.4",             short: "GLM-5.4",    org: "Zhipu AI",        harness: "Claude Code 2.1.347",   shape: "square",  color: "var(--m-glm)"     },
  "MiniMax-M4":               { key: "minimax", cls: "c-minimax", name: "MiniMax-M4",          short: "MiniMax-M4", org: "MiniMax",         harness: "Claude Code 2.1.347",   shape: "hex",     color: "var(--m-minimax)" },
  "oracle":                   { key: "oracle",  cls: "c-oracle",  name: "Ascend C Oracle",     short: "Oracle",     org: "Verified Ref",    harness: "Reference",           shape: "ring",    color: "var(--m-oracle)"  },
  "h100":                     { key: "h100",    cls: "c-h100",    name: "NVIDIA H100 SXM5",    short: "H100 SXM5",  org: "SM90 Baseline",   harness: "1× / 4× NVLink",      shape: "cross",   color: "var(--m-h100)"    },
};

const MODEL_ORDER = [
  "gpt-6.3-astra", "gemini-4-neon-xhigh", "gemini-helium-xhigh", "gpt-6.2-sol",
  "deepseek-v4.1-flash-1214", "k3.2-flash", "kimi-k3.1-pro", "qwen4-max", "glm-5.4", "MiniMax-M4",
];

const LEVEL_INFO = [
  { id: "L1", num: 1, n: 10, budget: 20,  en: "Single-stage vector / quant",       zh: "单阶段向量 / 量化融合" },
  { id: "L2", num: 2, n: 10, budget: 30,  en: "Multi-stage reduce / scatter / 2D", zh: "多阶段归约 / 散写 / 2D 网格" },
  { id: "L3", num: 3, n: 25, budget: 45,  en: "Fused pipeline / sparse / scientific", zh: "复杂融合流水 / 稀疏 / 科学计算" },
  { id: "L4", num: 4, n: 55, budget: 90,  en: "Superfused Cube + Vector flagship", zh: "超融合 Cube+Vector 旗舰算子" },
  { id: "L5", num: 5, n: 15, budget: 120, en: "4× NPU HCCS comm-compute fusion",   zh: "4× NPU HCCS 通信计算融合" },
];

const DOMAIN_CODES = {
  "LLM & Distributed Systems":           { code: "LLM", en: "LLM & Distributed",       zh: "大模型与分布式",   pill_en: "LLM",         pill_zh: "大模型" },
  "Vision, 3D & Multimodal":             { code: "VIS", en: "Vision, 3D & Multimodal", zh: "视觉、3D 与多模态", pill_en: "Vision & 3D", pill_zh: "视觉/3D" },
  "Bio, Genomics & Molecular Sci.":      { code: "BIO", en: "Bio & Molecular Sci.",    zh: "生信与分子科学",   pill_en: "Bio & Mol",   pill_zh: "生信/分子" },
  "Physics, PDE, Signal & Quant":        { code: "PHY", en: "Physics, PDE & Quant",    zh: "物理、PDE 与量化", pill_en: "Physics",     pill_zh: "物理/量化" },
  "Graph, Retrieval & Irregular Systems":{ code: "GRP", en: "Graph & Irregular Sys.",  zh: "图计算与非规则系统", pill_en: "Graph & Sys", pill_zh: "图/检索" },
};

/* ---------- Global App State ------------------------------------------- */
const state = {
  lang: (() => { try { return localStorage.getItem("c2a_lang") === "zh" ? "zh" : "en"; } catch { return "en"; } })(),
  meta: null,
  leaderboard: null,
  tasks: [],
  taskMap: new Map(),
  trajIndex: [],
  detailCache: new Map(),
  trajCache: new Map(),

  lbLevel: "ALL",
  lbDomain: "ALL",
  lbSortKey: "norm_score",
  lbSortAsc: false,
  tierMetric: "norm",

  anytimeVariant: "verified",
  h2hModelA: "gpt-6.3-astra",
  h2hModelB: "gemini-4-neon-xhigh",

  filterLvl: "ALL",
  filterDom: "ALL",
  filterWorld: "ALL",
  filterStatus: "ALL",
  filterSearch: "",
  taskSort: "index",

  drawerTaskId: null,
  drawerTab: "insp-overview",
  drawerLatencyMetric: "latency",
  drawerCodeSource: null,

  studioTaskId: null,
  studioVisibleModels: MODEL_ORDER.slice(0, 4),
  studioFocusModel: "gpt-6.3-astra",
  studioFilter: "all",
  studioSelectedStepIdx: null,
  studioArtTab: "art-step",
  studioScrubSec: null,
  playbackTimer: null,
  // Performance caches for Trajectory Studio
  studioStaticCacheKey: "",
  studioReadoutRefs: null,
  studioCurveMeta: null,
};

function L() { return I18N[state.lang]; }
function taskSummary(t) { return state.lang === "zh" ? (t.summary_zh || t.summary_en || "") : (t.summary_en || humanTitle(t.id)); }
function domLabel(dm) { return DOMAIN_CODES[dm]?.[state.lang] || dm; }
function lvlName(lv) { return lv[state.lang] || lv.en; }

function fmtX(v) {
  if (v == null || !isFinite(v) || v <= 0) return "—";
  if (v >= 10) return v.toFixed(1);
  return v.toFixed(2);
}
function fmtCost(v) {
  if (v == null || !isFinite(v)) return "—";
  if (v >= 20) return `$${Math.round(v).toLocaleString()}`;
  return `$${v.toFixed(2)}`;
}
function fmtUs(v) {
  if (v == null || !isFinite(v) || v <= 0) return "—";
  if (v >= 1000) return `${(v / 1000).toFixed(2)} ms`;
  if (v >= 100) return `${v.toFixed(0)} µs`;
  if (v >= 10) return `${v.toFixed(1)} µs`;
  return `${v.toFixed(2)} µs`;
}
function fmtTime(sec) {
  if (sec == null || !isFinite(sec)) return "00:00";
  const s = Math.max(0, Math.round(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
function speedupBin(sp) {
  if (sp == null || sp <= 0) return "s1";
  if (sp < 2) return "s1";
  if (sp < 5) return "s2";
  if (sp < 15) return "s3";
  if (sp < 40) return "s4";
  return "s5";
}
function cellStatusClass(mc) {
  if (!mc) return "";
  if (mc.pass) return speedupBin(mc.speedup);
  const fc = mc.failure_category || "";
  if (fc === "wrong_output") return "wrong";
  if (fc.startsWith("anti_cheat")) return "cheat";
  return "compile";
}
function svgMarker(shape, cx, cy, r = 4.2, extraClass = "ch-dot") {
  if (shape === "square") {
    const s = r * 1.7;
    return `<rect class="${extraClass}" x="${(cx - s / 2).toFixed(1)}" y="${(cy - s / 2).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" />`;
  }
  if (shape === "tri") {
    const h = r * 1.15;
    return `<polygon class="${extraClass}" points="${cx.toFixed(1)},${(cy - r * 1.25).toFixed(1)} ${(cx + r * 1.2).toFixed(1)},${(cy + h).toFixed(1)} ${(cx - r * 1.2).toFixed(1)},${(cy + h).toFixed(1)}" />`;
  }
  if (shape === "diamond") {
    const d = r * 1.25;
    return `<polygon class="${extraClass}" points="${cx.toFixed(1)},${(cy - d).toFixed(1)} ${(cx + d).toFixed(1)},${cy.toFixed(1)} ${cx.toFixed(1)},${(cy + d).toFixed(1)} ${(cx - d).toFixed(1)},${cy.toFixed(1)}" />`;
  }
  if (shape === "hex") {
    const hr = r * 1.15, dx = hr * 0.866, dy = hr * 0.5;
    return `<polygon class="${extraClass}" points="${cx.toFixed(1)},${(cy - hr).toFixed(1)} ${(cx + dx).toFixed(1)},${(cy - dy).toFixed(1)} ${(cx + dx).toFixed(1)},${(cy + dy).toFixed(1)} ${cx.toFixed(1)},${(cy + hr).toFixed(1)} ${(cx - dx).toFixed(1)},${(cy + dy).toFixed(1)} ${(cx - dx).toFixed(1)},${(cy - dy).toFixed(1)}" />`;
  }
  if (shape === "ring") return `<circle class="ch-dot--hollow" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" />`;
  if (shape === "cross") {
    const d = r * 0.95;
    return `<g stroke="var(--m-h100)" stroke-width="1.8" stroke-linecap="round"><line x1="${(cx - d).toFixed(1)}" y1="${(cy - d).toFixed(1)}" x2="${(cx + d).toFixed(1)}" y2="${(cy + d).toFixed(1)}"/><line x1="${(cx - d).toFixed(1)}" y1="${(cy + d).toFixed(1)}" x2="${(cx + d).toFixed(1)}" y2="${(cy - d).toFixed(1)}"/></g>`;
  }
  return `<circle class="${extraClass}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" />`;
}

/* ---------- Zero-Reflow Tooltip Controller ----------------------------- */
let _tipW = 240, _tipH = 60;
const tooltipEl = () => document.getElementById("tooltip");
function showTooltip(evt, html) {
  const el = tooltipEl();
  if (!el) return;
  el.innerHTML = html;
  el.classList.add("is-on");
  _tipW = el.offsetWidth || 240;
  _tipH = el.offsetHeight || 60;
  moveTooltip(evt);
}
function moveTooltip(evt) {
  const el = tooltipEl();
  if (!el || !el.classList.contains("is-on")) return;
  const pad = 14;
  let x = evt.clientX + pad, y = evt.clientY + pad;
  if (x + _tipW > window.innerWidth - 12) x = evt.clientX - _tipW - pad;
  if (y + _tipH > window.innerHeight - 12) y = evt.clientY - _tipH - pad;
  el.style.left = `${Math.max(8, x)}px`;
  el.style.top = `${Math.max(8, y)}px`;
}
function hideTooltip() {
  const el = tooltipEl();
  if (el) el.classList.remove("is-on");
}
function bindSvgTooltips(svg) {
  svg.querySelectorAll("[data-tip]").forEach((el) => {
    el.addEventListener("mouseenter", (e) => showTooltip(e, el.dataset.tip));
    el.addEventListener("mousemove", moveTooltip);
    el.addEventListener("mouseleave", hideTooltip);
  });
}
function niceMax(v) {
  if (v <= 2) return 2;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const norm = v / pow;
  const nice = norm <= 1.2 ? 1.2 : norm <= 1.6 ? 1.6 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 4 ? 4 : norm <= 5 ? 5 : norm <= 8 ? 8 : 10;
  return nice * pow;
}

/* ---------- Fig. 1: Level Multiples ------------------------------------ */
function renderLevelMultiples(container, levelRowsByModel, oracleByLevel, mode = "norm") {
  const maxLog = Math.log10(650), minLog = Math.log10(0.8);
  const logX = (v, x0, x1) => x0 + ((Math.log10(Math.max(0.8, Math.min(650, v || 0.8))) - minLog) / (maxLog - minLog)) * (x1 - x0);
  const isZh = state.lang === "zh";

  container.innerHTML = LEVEL_INFO.map((lv) => {
    const orSp = oracleByLevel[lv.id] || 1;
    const nMod = MODEL_ORDER.length, rowH = 22, yTop = 26, W = 240, H = yTop + nMod * rowH + 22;
    let innerSvg = "";

    if (mode === "norm") {
      const bx0 = 0, bx1 = 148;
      const ticksSvg = [0, 50, 100].map((tv) => {
        const x = bx0 + (tv / 100) * (bx1 - bx0);
        return `<line class="ch-grid" x1="${x.toFixed(1)}" y1="${yTop - 4}" x2="${x.toFixed(1)}" y2="${yTop + nMod * rowH}"/>
          <text class="ch-tick" x="${x.toFixed(1)}" y="${yTop + nMod * rowH + 13}" text-anchor="${tv === 0 ? "start" : tv === 100 ? "end" : "middle"}">${tv}</text>`;
      }).join("");
      const rowsSvg = MODEL_ORDER.map((mid, idx) => {
        const m = MODEL_META[mid], st = levelRowsByModel[mid]?.[lv.id];
        const cy = yTop + idx * rowH + 11, ns = st?.norm_score ?? 0;
        const bw = Math.max(1.5, (ns / 100) * (bx1 - bx0));
        const tip = `<b>${m.name}</b> · ${lv.id}<br>NormScore: <b>${ns.toFixed(1)}</b><br>Pass@1: ${st?.pass ?? 0}/${st?.total ?? lv.n} (${(st?.pass_rate ?? 0).toFixed(0)}%)<br>${isZh ? "加速比" : "Speedup"}: ${fmtX(st?.geomean_speedup)}× · HAP ${st?.mean_hap_pct != null ? st.mean_hap_pct.toFixed(1) + "%" : "—"}`;
        return `<g class="${m.cls}" data-tip="${esc(tip)}">
          <rect class="ch-bar--track" x="${bx0}" y="${cy - 4.5}" width="${bx1 - bx0}" height="9" rx="1"/>
          <rect class="ch-bar" x="${bx0}" y="${cy - 4.5}" width="${bw.toFixed(1)}" height="9" rx="1"/>
          <text class="ch-tick ch-tick--strong" x="${W}" y="${cy + 3.2}" text-anchor="end">${ns.toFixed(1)} <tspan fill="var(--ink-4)">(${st?.pass ?? 0}/${st?.total ?? lv.n})</tspan></text>
        </g>`;
      }).join("");
      innerSvg = `<text class="ch-title" x="0" y="11">NormScore (0–100)</text>
        <text class="ch-title" x="${W}" y="11" text-anchor="end">${isZh ? "通过" : "Pass"}</text>
        ${ticksSvg}${rowsSvg}
        <line class="ch-axis" x1="${bx0}" y1="${yTop + nMod * rowH}" x2="${bx1}" y2="${yTop + nMod * rowH}"/>`;
    } else if (mode === "pass45") {
      const bx0 = 0, bx1 = 162;
      const ticksSvg = [0, 50, 100].map((tv) => {
        const x = bx0 + (tv / 100) * (bx1 - bx0);
        return `<line class="ch-grid" x1="${x.toFixed(1)}" y1="${yTop - 4}" x2="${x.toFixed(1)}" y2="${yTop + nMod * rowH}"/>
          <text class="ch-tick" x="${x.toFixed(1)}" y="${yTop + nMod * rowH + 13}" text-anchor="${tv === 0 ? "start" : tv === 100 ? "end" : "middle"}">${tv}%</text>`;
      }).join("");
      const rowsSvg = MODEL_ORDER.map((mid, idx) => {
        const m = MODEL_META[mid], st = levelRowsByModel[mid]?.[lv.id];
        const cy = yTop + idx * rowH + 11, pFin = st?.pass_rate ?? 0, p45 = st?.pass45_rate ?? pFin;
        const wFin = (pFin / 100) * (bx1 - bx0), w45 = (p45 / 100) * (bx1 - bx0);
        const tip = `<b>${m.name}</b> · ${lv.id}<br>Pass@45m: <b>${p45.toFixed(0)}%</b> (${st?.pass45 ?? 0}/${st?.total ?? lv.n})<br>${isZh ? "满预算通过" : "Final Pass@1"}: <b>${pFin.toFixed(0)}%</b> (${st?.pass ?? 0}/${st?.total ?? lv.n})`;
        return `<g class="${m.cls}" data-tip="${esc(tip)}">
          <rect class="ch-bar--track" x="${bx0}" y="${cy - 4.5}" width="${bx1 - bx0}" height="9" rx="1"/>
          <rect class="ch-bar" x="${bx0}" y="${cy - 4.5}" width="${Math.max(0, wFin).toFixed(1)}" height="9" rx="1" opacity="0.32"/>
          <rect class="ch-bar" x="${bx0}" y="${cy - 4.5}" width="${Math.max(0, w45).toFixed(1)}" height="9" rx="1"/>
          <text class="ch-tick ch-tick--strong" x="${W}" y="${cy + 3.2}" text-anchor="end">${p45.toFixed(0)}%<tspan fill="var(--ink-4)">→${pFin.toFixed(0)}%</tspan></text>
        </g>`;
      }).join("");
      innerSvg = `<text class="ch-title" x="0" y="11">${isZh ? "Pass@45m(实) vs 满预算" : "Pass@45m (solid) vs Final"}</text>
        ${ticksSvg}${rowsSvg}
        <line class="ch-axis" x1="${bx0}" y1="${yTop + nMod * rowH}" x2="${bx1}" y2="${yTop + nMod * rowH}"/>`;
    } else {
      const bx0 = 0, bx1 = 100, sx0 = 116, sx1 = 228, oracleX = logX(orSp, sx0, sx1);
      const ticksSvg = [1, 10, 100, 500].map((tv) => {
        const x = logX(tv, sx0, sx1);
        return `<line class="ch-grid" x1="${x.toFixed(1)}" y1="${yTop - 4}" x2="${x.toFixed(1)}" y2="${yTop + nMod * rowH}"/>
          <text class="ch-tick" x="${x.toFixed(1)}" y="${yTop + nMod * rowH + 13}" text-anchor="middle">${tv}×</text>`;
      }).join("");
      const rowsSvg = MODEL_ORDER.map((mid, idx) => {
        const m = MODEL_META[mid], st = levelRowsByModel[mid]?.[lv.id];
        const cy = yTop + idx * rowH + 11, pr = st?.pass_rate ?? 0, sp = st?.geomean_speedup;
        const bw = Math.max(1.5, (pr / 100) * (bx1 - bx0)), spX = sp ? logX(sp, sx0, sx1) : null;
        const tip = `<b>${m.name}</b> · ${lv.id}<br>Pass@1: ${pr.toFixed(0)}% (${st?.pass ?? 0}/${st?.total ?? lv.n})<br>${isZh ? "加速比" : "Geomean Speedup"}: ${fmtX(sp)}× · Oracle ${fmtX(orSp)}×`;
        return `<g class="${m.cls}" data-tip="${esc(tip)}">
          <rect class="ch-bar--track" x="${bx0}" y="${cy - 3.5}" width="${bx1 - bx0}" height="7" rx="1"/>
          <rect class="ch-bar" x="${bx0}" y="${cy - 3.5}" width="${bw.toFixed(1)}" height="7" rx="1"/>
          <line class="ch-grid" x1="${sx0}" y1="${cy}" x2="${sx1}" y2="${cy}"/>
          ${spX != null ? `<line x1="${sx0}" y1="${cy}" x2="${spX.toFixed(1)}" y2="${cy}" stroke="var(--c)" stroke-width="1.25" opacity="0.45"/>${svgMarker(m.shape, spX, cy, 3.6)}` : `<text class="ch-tick" x="${sx0 + 2}" y="${cy + 3}">0</text>`}
        </g>`;
      }).join("");
      innerSvg = `<text class="ch-title" x="${bx0}" y="11">Pass@1 %</text>
        <text class="ch-title" x="${sx0}" y="11">${isZh ? "加速比 (log)" : "Speedup (log)"}</text>
        ${ticksSvg}
        <line class="ch-ref-oracle" x1="${oracleX.toFixed(1)}" y1="${yTop - 6}" x2="${oracleX.toFixed(1)}" y2="${yTop + nMod * rowH + 2}"/>
        ${rowsSvg}
        <line class="ch-axis" x1="${bx0}" y1="${yTop + nMod * rowH}" x2="${bx1}" y2="${yTop + nMod * rowH}"/>
        <line class="ch-axis" x1="${sx0}" y1="${yTop + nMod * rowH}" x2="${sx1}" y2="${yTop + nMod * rowH}"/>
        <text class="ch-tick" x="${bx0}" y="${yTop + nMod * rowH + 13}">0%</text>
        <text class="ch-tick" x="${bx1}" y="${yTop + nMod * rowH + 13}" text-anchor="end">100%</text>`;
    }

    return `<div class="multiple">
      <div class="multiple__head">
        <span class="multiple__lvl">${lv.id}</span>
        <span class="multiple__meta">${lv.n} ${isZh ? "题" : "tasks"} · ${lv.budget}m<br>Oracle ${fmtX(orSp)}×</span>
      </div>
      <div class="multiple__name">${esc(lvlName(lv))}</div>
      <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${lv.id} performance">${innerSvg}</svg>
    </div>`;
  }).join("");

  container.querySelectorAll("svg.chart").forEach(bindSvgTooltips);
}

/* ---------- Fig. 2: 5-Domain Triple Dot-Plot --------------------------- */
function renderDomainChart(svg, domainStats, oracleByDomain) {
  const domains = Object.keys(DOMAIN_CODES);
  const W = 1320, H = 318, y0 = 42, rowH = 50;
  const nX0 = 210, nX1 = 540;
  const pX0 = 592, pX1 = 922;
  const sX0 = 974, sX1 = 1304;
  const minL = Math.log10(1), maxL = Math.log10(420);
  const normX = (v) => nX0 + (Math.max(0, Math.min(100, v || 0)) / 100) * (nX1 - nX0);
  const passX = (p) => pX0 + (Math.max(0, Math.min(100, p || 0)) / 100) * (pX1 - pX0);
  const logX = (v) => sX0 + ((Math.log10(Math.max(1, Math.min(420, v || 1))) - minL) / (maxL - minL)) * (sX1 - sX0);
  const yEnd = y0 + domains.length * rowH - 12;
  const isZh = state.lang === "zh";

  const parts = [];
  parts.push(`<text class="ch-title" x="${nX0}" y="18">${isZh ? "归一化速度分 (0–100)" : "Normalized speed score (0–100)"}</text>`);
  parts.push(`<text class="ch-title" x="${pX0}" y="18">${isZh ? "通过率 Pass@1 (%)" : "Pass@1 rate (%)"}</text>`);
  parts.push(`<text class="ch-title" x="${sX0}" y="18">${isZh ? "通过题几何平均加速比 (log₁₀)" : "Passing geomean speedup (log₁₀)"}</text>`);

  [0, 25, 50, 75, 100].forEach((t) => {
    const nx = normX(t);
    parts.push(`<line class="ch-grid" x1="${nx.toFixed(1)}" y1="${y0 - 12}" x2="${nx.toFixed(1)}" y2="${yEnd}"/>`);
    parts.push(`<text class="ch-tick" x="${nx.toFixed(1)}" y="${yEnd + 18}" text-anchor="middle">${t}</text>`);

    const px = passX(t);
    parts.push(`<line class="ch-grid" x1="${px.toFixed(1)}" y1="${y0 - 12}" x2="${px.toFixed(1)}" y2="${yEnd}"/>`);
    parts.push(`<text class="ch-tick" x="${px.toFixed(1)}" y="${yEnd + 18}" text-anchor="middle">${t}%</text>`);
  });
  [1, 5, 20, 100, 350].forEach((t) => {
    const sx = logX(t);
    parts.push(`<line class="ch-grid" x1="${sx.toFixed(1)}" y1="${y0 - 12}" x2="${sx.toFixed(1)}" y2="${yEnd}"/>`);
    parts.push(`<text class="ch-tick" x="${sx.toFixed(1)}" y="${yEnd + 18}" text-anchor="middle">${t}×</text>`);
  });

  domains.forEach((dm, idx) => {
    const info = DOMAIN_CODES[dm], cy = y0 + idx * rowH + 14;
    const totalN = domainStats[MODEL_ORDER[0]]?.[dm]?.total || 0;
    const lbl = domLabel(dm);

    parts.push(`<line class="ch-grid" x1="${nX0}" y1="${cy}" x2="${nX1}" y2="${cy}"/>`);
    parts.push(`<line class="ch-grid" x1="${pX0}" y1="${cy}" x2="${pX1}" y2="${cy}"/>`);
    parts.push(`<line class="ch-grid" x1="${sX0}" y1="${cy}" x2="${sX1}" y2="${cy}"/>`);
    parts.push(`<text class="ch-label--sans" x="0" y="${cy - 1}" font-weight="500">${esc(lbl)}</text>`);
    parts.push(`<text class="ch-tick" x="0" y="${cy + 13}">${info.code} · ${totalN} ${isZh ? "题" : "tasks"}</text>`);

    const nVals = [], pVals = [], sVals = [];
    MODEL_ORDER.forEach((mid) => {
      const st = domainStats[mid]?.[dm];
      if (st?.norm_score != null) nVals.push(normX(st.norm_score));
      if (st?.pass_rate != null) pVals.push(passX(st.pass_rate));
      if (st?.geomean_speedup != null) sVals.push(logX(st.geomean_speedup));
    });
    if (nVals.length >= 2) parts.push(`<line class="ch-connector--strong" x1="${Math.min(...nVals).toFixed(1)}" y1="${cy}" x2="${Math.max(...nVals).toFixed(1)}" y2="${cy}"/>`);
    if (pVals.length >= 2) parts.push(`<line class="ch-connector--strong" x1="${Math.min(...pVals).toFixed(1)}" y1="${cy}" x2="${Math.max(...pVals).toFixed(1)}" y2="${cy}"/>`);
    if (sVals.length >= 2) parts.push(`<line class="ch-connector--strong" x1="${Math.min(...sVals).toFixed(1)}" y1="${cy}" x2="${Math.max(...sVals).toFixed(1)}" y2="${cy}"/>`);

    const orSp = oracleByDomain[dm];
    if (orSp) parts.push(`<g class="c-oracle" data-tip="<b>Ascend C Oracle</b><br>${esc(lbl)}<br>${isZh ? "几何均值" : "Geomean"}: ${fmtX(orSp)}×">${svgMarker("ring", logX(orSp), cy, 4.8)}</g>`);

    [...MODEL_ORDER].reverse().forEach((mid) => {
      const m = MODEL_META[mid], st = domainStats[mid]?.[dm];
      if (!st || !st.completed) return;
      if (st.norm_score != null) {
        parts.push(`<g class="${m.cls}" data-tip="<b>${m.name}</b><br>${esc(lbl)}<br>NormScore: <b>${st.norm_score.toFixed(1)}</b> · Pass: ${st.pass}/${st.total} (${st.pass_rate.toFixed(1)}%)">${svgMarker(m.shape, normX(st.norm_score), cy, 4.6)}</g>`);
      }
      if (st.pass_rate != null) {
        parts.push(`<g class="${m.cls}" data-tip="<b>${m.name}</b><br>${esc(lbl)}<br>Pass@1: <b>${st.pass_rate.toFixed(1)}%</b> (${st.pass}/${st.total}) · NormScore: ${(st.norm_score ?? 0).toFixed(1)}">${svgMarker(m.shape, passX(st.pass_rate), cy, 4.6)}</g>`);
      }
      if (st.geomean_speedup != null) {
        parts.push(`<g class="${m.cls}" data-tip="<b>${m.name}</b><br>${esc(lbl)}<br>${isZh ? "加速比" : "Pass Geomean"}: <b>${fmtX(st.geomean_speedup)}×</b> · HAP ${st.mean_hap_pct != null ? st.mean_hap_pct.toFixed(1) + "%" : "—"}">${svgMarker(m.shape, logX(st.geomean_speedup), cy, 4.6)}</g>`);
      }
    });
  });

  parts.push(`<line class="ch-axis" x1="${nX0}" y1="${yEnd}" x2="${nX1}" y2="${yEnd}"/>`);
  parts.push(`<line class="ch-axis" x1="${pX0}" y1="${yEnd}" x2="${pX1}" y2="${yEnd}"/>`);
  parts.push(`<line class="ch-axis" x1="${sX0}" y1="${yEnd}" x2="${sX1}" y2="${yEnd}"/>`);
  svg.innerHTML = parts.join("");
  bindSvgTooltips(svg);
}

/* ---------- Fig. 3: Cost-Performance Pareto Frontier ------------------- */
function renderFrontierChart(svg, modelRows, xAxisMode = "cost") {
  const W = 520, H = 318, ml = 46, mr = 24, mt = 32, mb = 44, pw = W - ml - mr, ph = H - mt - mb;
  const isLogX = xAxisMode === "cost";
  const isZh = state.lang === "zh";

  const pts = modelRows.filter((r) => r.completed > 0).map((r) => ({
    ...r,
    xVal: xAxisMode === "cost" ? Math.max(0.5, r.cost_total || 1) : xAxisMode === "tokens" ? Math.max(1, (r.avg_output_tokens || 1000) / 1000) : Math.max(1, r.avg_wall_min || 1),
    yVal: r.norm_score ?? 0,
  }));

  const rawMinX = Math.min(...pts.map((p) => p.xVal), 25);
  const rawMaxX = Math.max(...pts.map((p) => p.xVal), 100);
  const minLogX = Math.log10(Math.max(0.2, rawMinX * 0.65));
  const maxLogX = Math.log10(Math.max(rawMaxX * 1.55, rawMinX * 5));
  const maxLinX = Math.max(...pts.map((p) => p.xVal), xAxisMode === "tokens" ? 120 : 80) * 1.15;
  const xScale = (v) => isLogX ? ml + ((Math.log10(Math.max(0.2, v)) - minLogX) / (maxLogX - minLogX)) * pw : ml + (v / maxLinX) * pw;
  const yScale = (v) => mt + ph - ((Math.max(-6, Math.min(104, v)) + 6) / 110) * ph;

  const yTicks = [0, 20, 40, 60, 80, 100];
  const logCandidates = [0.3, 1, 3, 10, 30, 100, 300, 1000, 3000];
  const xTicks = isLogX
    ? logCandidates.filter((t) => Math.log10(t) >= minLogX + 0.01 && Math.log10(t) <= maxLogX - 0.01)
    : (xAxisMode === "tokens" ? [0, 40, 80, 120, 160].filter((t) => t <= maxLinX) : [0, 20, 40, 60, 80].filter((t) => t <= maxLinX));

  const scopeN = pts[0]?.total_in_scope || 115;
  const xLabel = xAxisMode === "cost"
    ? (isZh ? `总 API 成本 (${scopeN} 题, USD, log₁₀)` : `Total API cost (${scopeN} tasks, USD, log₁₀)`)
    : xAxisMode === "tokens"
      ? (isZh ? "单题平均输出 Token (K)" : "Avg output tokens / task (K)")
      : (isZh ? "单题平均耗时 (分钟)" : "Avg wall time / task (min)");

  const parts = [];
  parts.push(`<text class="ch-title" x="${ml}" y="14">${isZh ? "归一化速度分 (0–100)" : "Normalized speed score (0–100)"}</text>`);
  parts.push(`<text class="ch-title" x="${W - mr}" y="${H - 8}" text-anchor="end">${xLabel}</text>`);

  yTicks.forEach((t) => {
    const y = yScale(t);
    parts.push(`<line class="ch-grid" x1="${ml}" y1="${y.toFixed(1)}" x2="${W - mr}" y2="${y.toFixed(1)}"/>`);
    parts.push(`<text class="ch-tick" x="${ml - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${t}</text>`);
  });
  xTicks.forEach((t) => {
    const x = xScale(t);
    const fmtTick = isLogX ? (t >= 1000 ? `$${t / 1000}k` : `$${t}`) : (xAxisMode === "tokens" ? `${t}K` : `${t}m`);
    parts.push(`<line class="ch-grid ch-grid--v" x1="${x.toFixed(1)}" y1="${mt}" x2="${x.toFixed(1)}" y2="${mt + ph}"/>`);
    parts.push(`<text class="ch-tick" x="${x.toFixed(1)}" y="${mt + ph + 16}" text-anchor="middle">${fmtTick}</text>`);
  });

  const sortedByX = [...pts].sort((a, b) => a.xVal - b.xVal);
  const pareto = [];
  let bestY = -Infinity;
  sortedByX.forEach((p) => { if (p.yVal > bestY) { pareto.push(p); bestY = p.yVal; } });
  const paretoIds = new Set(pareto.map((p) => p.id));
  if (pareto.length >= 2) {
    const d = pareto.map((p, i) => `${i === 0 ? "M" : "L"}${xScale(p.xVal).toFixed(1)},${yScale(p.yVal).toFixed(1)}`).join(" ");
    parts.push(`<path class="ch-frontier-area" d="${d} L${xScale(pareto[pareto.length - 1].xVal).toFixed(1)},${mt + ph} L${xScale(pareto[0].xVal).toFixed(1)},${mt + ph} Z"/>`);
    parts.push(`<path class="ch-frontier" d="${d}"/>`);
  }

  const costOffsets = {
    "gpt-6.3-astra": [-13, 4, "end"], "gemini-4-neon-xhigh": [-13, -2, "end"],
    "gemini-helium-xhigh": [14, -2, "start"], "gpt-6.2-sol": [-14, 10, "end"],
    "deepseek-v4.1-flash-1214": [10, -8, "start"], "kimi-k3.1-pro": [10, -4, "start"],
    "k3.2-flash": [10, 4, "start"], "qwen4-max": [0, -13, "middle"],
    "glm-5.4": [10, 4, "start"], "MiniMax-M4": [-10, 3, "end"],
  };

  pts.forEach((p) => {
    const m = MODEL_META[p.id], cx = xScale(p.xVal), cy = yScale(p.yVal);
    const r = 5 + Math.sqrt(Math.max(4, p.pass_rate)) * 0.95, onPareto = paretoIds.has(p.id);
    const tip = `<b>${m.name}</b><br>NormScore: <b>${p.yVal.toFixed(2)}</b> · Pass@1: ${p.pass_rate.toFixed(1)}% (${p.pass}/${p.total_in_scope})<br>${isZh ? "加速比" : "Speedup"}: ${fmtX(p.geomean_speedup)}× · H100 SXM5: ${fmtX(p.geomean_h100_ratio)}×<br>${isZh ? "总成本" : "Total Cost"}: <b>${fmtCost(p.cost_total)}</b> (${p.total_in_scope} ${isZh ? "题" : "tasks"})`;
    let lx, ly, anchor;
    if (xAxisMode === "cost" && costOffsets[p.id]) {
      const [dx, dy, a] = costOffsets[p.id];
      lx = cx + dx; ly = cy + dy; anchor = a;
    } else {
      anchor = cx > W - 140 ? "end" : "start";
      lx = anchor === "end" ? cx - r - 5 : cx + r + 5;
      ly = cy + 3;
    }
    parts.push(`<g class="${m.cls}" data-tip="${esc(tip)}">
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="var(--c)" fill-opacity="${onPareto ? "0.20" : "0.10"}" stroke="var(--c)" stroke-width="${onPareto ? "1.9" : "1.2"}"/>
      ${svgMarker(m.shape, cx, cy, 3.3)}
      <text class="${onPareto ? "ch-value" : "ch-tick"} ch-knock ch-knock--paper" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}">${m.short}${xAxisMode === "cost" && onPareto ? ` ${fmtCost(p.cost_total)}` : ""}</text>
    </g>`);
  });

  parts.push(`<line class="ch-axis" x1="${ml}" y1="${mt + ph}" x2="${W - mr}" y2="${mt + ph}"/>`);
  svg.innerHTML = parts.join("");
  bindSvgTooltips(svg);
}

/* ---------- Fig. 4: 115-Task Matrix (Continuous vs-H100 Ramp / Red Fail) */
const H100_RAMP_MIN = 0.1;
const H100_RAMP_MAX = 10.0;
const RAMP_STOPS_LIGHT = [
  [212, 234, 217], // --s1 (#D4EAD9)
  [154, 208, 170], // --s2 (#9AD0AA)
  [89,  175, 121], // --s3 (#59AF79) -> 1.0x H100 parity
  [39,  133, 80],  // --s4 (#278550)
  [17,  83,  48],  // --s5 (#115330)
];
const RAMP_STOPS_DARK = [
  [28,  56,  39],  // --s1 (#1C3827)
  [39,  87,  59],  // --s2 (#27573B)
  [54,  126, 84],  // --s3 (#367E54) -> 1.0x H100 parity
  [78,  169, 116], // --s4 (#4EA974)
  [122, 211, 157], // --s5 (#7AD39D)
];
function lerpRampColor(stops, t) {
  const c = Math.max(0, Math.min(1, t));
  const scaled = c * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const f = scaled - idx;
  const a = stops[idx], b = stops[idx + 1];
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)})`;
}
function h100RatioNorm(ratio) {
  if (ratio == null || !isFinite(ratio) || ratio <= 0) return 0;
  const lo = Math.log10(H100_RAMP_MIN), hi = Math.log10(H100_RAMP_MAX);
  return Math.max(0, Math.min(1, (Math.log10(ratio) - lo) / (hi - lo)));
}
function h100GradStyle(ratio) {
  const t = h100RatioNorm(ratio);
  return `--gl:${lerpRampColor(RAMP_STOPS_LIGHT, t)};--gd:${lerpRampColor(RAMP_STOPS_DARK, t)}`;
}

let _matrixBound = false;
function renderMatrix(scrollEl, tasks, onSelectTask, onOpenTraj) {
  const byLvl = {};
  LEVEL_INFO.forEach((lv) => { byLvl[lv.id] = tasks.filter((t) => t.level === lv.id); });

  const levelHeaders = LEVEL_INFO.map((lv) => {
    const count = byLvl[lv.id].length;
    return `<div class="matrix__lvl" style="--n:${count}" data-lvl="${lv.id}">${lv.id}<span>${count}</span></div>`;
  }).join("");

  const h100BaseStyle = h100GradStyle(1.0);
  const renderRow = (rowId, isRef) => {
    const m = MODEL_META[rowId];
    const groups = LEVEL_INFO.map((lv) => {
      const cells = byLvl[lv.id].map((t) => {
        if (isRef) {
          return `<span class="cell pass-grad" style="${h100BaseStyle}" data-tid="${t.id}" data-mid="h100"></span>`;
        }
        const mc = t.models[rowId];
        if (mc?.pass) {
          return `<span class="cell pass-grad" style="${h100GradStyle(mc.h100_over_ascend)}" data-tid="${t.id}" data-mid="${rowId}"></span>`;
        }
        const cls = cellStatusClass(mc);
        return `<span class="cell ${cls}" data-tid="${t.id}" data-mid="${rowId}"></span>`;
      }).join("");
      return `<div class="matrix__group">${cells}</div>`;
    }).join("");

    const rightTag = isRef ? "1.00×" : `${tasks.filter((t) => t.models[rowId]?.pass).length}/${tasks.length}`;
    return `<div class="matrix__row ${isRef ? "is-ref" : ""} ${m.cls}">
      <div class="matrix__label">
        <span class="swatch swatch--${m.shape}"></span>
        <span class="${isRef ? "serif" : ""}" style="${isRef ? "font-style:italic" : ""}">${m.name}</span>
        <span class="faint num">${rightTag}</span>
      </div>
      <div class="matrix__cells">${groups}</div>
    </div>`;
  };

  scrollEl.innerHTML = `
    <div class="matrix__levels"><div></div><div class="matrix__lvlbar">${levelHeaders}</div></div>
    ${renderRow("h100", true)}
    ${MODEL_ORDER.map((mid) => renderRow(mid, false)).join("")}
  `;

  // Render continuous green-pass (vs H100) / red-fail legend cleanly in active language
  const l = L();
  document.getElementById("matrix-legend").innerHTML = `
    <div class="ramp">
      <span>${esc(l.mat_pass_ramp)}</span>
      <span class="stack" style="gap:4px">
        <span class="ramp__bar"></span>
        <span class="ramp__ticks">
          <span style="left:0">≤0.1×</span>
          <span style="left:24%;transform:translateX(-50%)">0.3×</span>
          <span class="t-mid" style="left:50%;transform:translateX(-50%)">1×</span>
          <span style="left:74%;transform:translateX(-50%)">3×</span>
          <span style="right:0">10×+</span>
        </span>
      </span>
    </div>
    <div class="legend">
      <span class="legend__item"><i class="legend__cell" style="background:var(--fail)"></i>${esc(l.mat_wrong)}</span>
      <span class="legend__item"><i class="legend__cell" style="background:var(--compile)"></i>${esc(l.mat_compile)}</span>
      <span class="legend__item"><i class="legend__cell" style="background-color:var(--cheat-bg);background-image:var(--hatch-cheat);box-shadow:inset 0 0 0 1px var(--cheat)"></i>${esc(l.mat_cheat)}</span>
    </div>
  `;

  if (_matrixBound) return;
  _matrixBound = true;
  let lastColTid = null;

  scrollEl.addEventListener("mouseover", (e) => {
    const cell = e.target.closest(".cell");
    if (!cell) return;
    const tid = cell.dataset.tid, mid = cell.dataset.mid;
    const t = state.taskMap.get(tid);
    if (!t) return;

    if (lastColTid && lastColTid !== tid) {
      scrollEl.querySelectorAll(`.cell[data-tid="${lastColTid}"]`).forEach((c) => c.classList.remove("is-col-hover"));
    }
    scrollEl.querySelectorAll(`.cell[data-tid="${tid}"]`).forEach((c) => c.classList.add("is-col-hover"));
    lastColTid = tid;

    const isZh = state.lang === "zh";
    let statusLine = "";
    if (mid === "h100") {
      const hwTag = t.world_size > 1 ? "4× H100 SXM5 NVLink" : "1× H100 SXM5 SM90";
      statusLine = `${hwTag} · <b>1.00×</b> ${isZh ? "基线" : "baseline"} · ${fmtUs(t.h100_us)}`;
    } else {
      const mc = t.models[mid];
      if (mc.pass) {
        statusLine = `PASS · vs H100 SXM5: <b>${mc.h100_over_ascend != null ? fmtX(mc.h100_over_ascend) + "×" : "—"}</b> (${fmtUs(mc.ascend_us)} vs ${fmtUs(t.h100_us)})<br>NormScore <b>${(mc.norm_score ?? 0).toFixed(1)}</b> · vs Eager <b>${fmtX(mc.speedup)}×</b> · HAP ${mc.hap_pct ?? "—"}%`;
      } else {
        statusLine = `<span style="color:#EF7D72">FAIL (${esc(mc.failure_category || "fail")})</span>${mc.fail_detail ? `<br><span class="t-dim">${esc(mc.fail_detail.slice(0, 75))}</span>` : ""}`;
      }
    }
    const sum = taskSummary(t);
    showTooltip(e, `<b>${esc(tid)}</b> <span class="t-dim">[${t.level} · ${DOMAIN_CODES[t.domain]?.code || ""}]</span><br>${esc(MODEL_META[mid].name)}<br>${statusLine}<br><span class="t-dim">${esc(sum.slice(0, 62))}${sum.length > 62 ? "…" : ""}</span>`);
  });

  scrollEl.addEventListener("mousemove", moveTooltip);
  scrollEl.addEventListener("mouseleave", () => {
    hideTooltip();
    if (lastColTid) {
      scrollEl.querySelectorAll(`.cell[data-tid="${lastColTid}"]`).forEach((c) => c.classList.remove("is-col-hover"));
      lastColTid = null;
    }
  });
  scrollEl.addEventListener("click", (e) => {
    const cell = e.target.closest(".cell");
    if (!cell) return;
    if (e.altKey) onOpenTraj(cell.dataset.tid, cell.dataset.mid === "h100" ? null : cell.dataset.mid);
    else onSelectTask(cell.dataset.tid);
  });
}

/* ---------- Fig. 5: Anytime Kernel Evolution Curves -------------------- */
function renderAnytimeChart(svg, lbModels, variant = "verified") {
  const W = 780, H = 390, ml = 46, mr = 136, mt = 24, mb = 38, pw = W - ml - mr, ph = H - mt - mb;
  const fracs = lbModels[0]?.evo?.curves?.fracs || [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
  const allVals = lbModels.flatMap((m) => m.evo?.curves?.[variant] || []);
  const maxVal = Math.max(100, ...allVals) * 1.2, minLog = Math.log10(1), maxLog = Math.log10(maxVal);
  const xPos = (f) => ml + (f / 100) * pw;
  const yPos = (v) => mt + ph - ((Math.log10(Math.max(1, v)) - minLog) / (maxLog - minLog)) * ph;
  const isZh = state.lang === "zh";

  const parts = [];
  parts.push(`<text class="ch-title" x="${ml}" y="13">${isZh ? (variant === "verified" ? "全量 115 题几何平均加速比 (log₁₀) · 盲测口径（未通过计 1×）" : "全量 115 题几何平均加速比 (log₁₀) · 全部 dev_bench 检查点") : (variant === "verified" ? "All-115 geomean speedup (log₁₀) · Verified anytime (fail = 1×)" : "All-115 geomean speedup (log₁₀) · All dev_bench checkpoints")}</text>`);
  parts.push(`<text class="ch-title" x="${ml + pw}" y="${H - 5}" text-anchor="end">${isZh ? "固定时间预算推进比例 (%)" : "Fraction of wall-clock budget (%)"}</text>`);

  [1, 2, 5, 10, 25, 50, 100].filter((t) => t <= maxVal).forEach((t) => {
    const y = yPos(t);
    parts.push(`<line class="ch-grid" x1="${ml}" y1="${y.toFixed(1)}" x2="${ml + pw}" y2="${y.toFixed(1)}"/>`);
    parts.push(`<text class="ch-tick" x="${ml - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${t}×</text>`);
  });
  [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100].forEach((t) => {
    const x = xPos(t);
    const isMajor = t % 10 === 0;
    parts.push(`<line class="ch-grid ch-grid--v" x1="${x.toFixed(1)}" y1="${mt}" x2="${x.toFixed(1)}" y2="${mt + ph}"${isMajor ? "" : ' opacity="0.4"'}/>`);
    if (isMajor) parts.push(`<text class="ch-tick" x="${x.toFixed(1)}" y="${mt + ph + 15}" text-anchor="middle">${t}%</text>`);
  });

  const endLabels = lbModels.map((lm) => {
    const vals = lm.evo?.curves?.[variant] || [];
    const endV = vals[vals.length - 1] || 1;
    return { id: lm.id, y: yPos(endV) };
  }).sort((a, b) => a.y - b.y);
  for (let i = 1; i < endLabels.length; i++) {
    if (endLabels[i].y - endLabels[i - 1].y < 15) endLabels[i].y = endLabels[i - 1].y + 15;
  }
  const labelYMap = new Map(endLabels.map((e) => [e.id, Math.min(mt + ph + 2, e.y)]));

  [...lbModels].reverse().forEach((lm) => {
    const m = MODEL_META[lm.id], vals = lm.evo?.curves?.[variant] || [];
    if (!vals.length) return;
    const isTop4 = MODEL_ORDER.indexOf(lm.id) < 4;
    const pts = [[0, 1.0], ...fracs.map((f, i) => [f, vals[i] || 1.0])];
    const d = pts.map(([f, v], i) => `${i === 0 ? "M" : "L"}${xPos(f).toFixed(1)},${yPos(v).toFixed(1)}`).join(" ");
    const endV = vals[vals.length - 1] || 1, endY = yPos(endV), lblY = labelYMap.get(lm.id);

    parts.push(`<g class="${m.cls}">
      <path class="ch-line" style="stroke-width:${isTop4 ? 2.2 : 1.5};opacity:${isTop4 ? 1 : 0.78}" d="${d}"/>
      <line x1="${(ml + pw + 2).toFixed(1)}" y1="${endY.toFixed(1)}" x2="${(ml + pw + 8).toFixed(1)}" y2="${(lblY - 3).toFixed(1)}" stroke="var(--c)" stroke-width="0.9" opacity="0.5"/>
      <text class="${isTop4 ? "ch-value" : "ch-tick"}" x="${(ml + pw + 11).toFixed(1)}" y="${lblY.toFixed(1)}" fill="var(--c)">${m.short} · ${fmtX(endV)}×</text>
    </g>`);

    fracs.forEach((f, idx) => {
      const v = vals[idx];
      if (v == null) return;
      const tip = `<b>${m.name}</b> · ${f}% ${isZh ? "预算" : "budget"}<br>${isZh ? "几何平均加速比" : "Geomean"}: <b>${fmtX(v)}×</b><br>${isZh ? "首通→峰值增益" : "First→Peak gain"}: ${fmtX(lm.evo.anytime_gain)}×`;
      parts.push(`<g class="${m.cls}" data-tip="${esc(tip)}">${svgMarker(m.shape, xPos(f), yPos(v), isTop4 ? 3.1 : 2.4)}</g>`);
    });
  });

  parts.push(`<line class="ch-axis" x1="${ml}" y1="${mt + ph}" x2="${ml + pw}" y2="${mt + ph}"/>`);
  svg.innerHTML = parts.join("");
  bindSvgTooltips(svg);
}

/* ---------- Fig. 6: Da Vinci Primitive Adoption ------------------------ */
function renderMicroarchChart(svg, lbModels) {
  const W = 640, H = 356, ml = 136, mr = 46, mt = 34, rowH = 29, pw = W - ml - mr;
  const yEnd = mt + lbModels.length * rowH;
  const xPos = (p) => ml + (Math.max(0, Math.min(100, p)) / 100) * pw;
  const isZh = state.lang === "zh";

  const series = [
    { key: "aic_pct",   cnt: "aic",   den: "n",  lbl: isZh ? "AIC Cube (矩阵)" : "AIC Cube (Matmul)", col: "var(--m-astra)", x: 136 },
    { key: "joint_pct", cnt: "joint", den: "n",  lbl: isZh ? "Cube+Vector 同步" : "Cube+Vec Sync",    col: "var(--m-neon)",  x: 296 },
    { key: "ipc_pct",   cnt: "ipc",   den: "n5", lbl: "L5 HCCS IPC",                                   col: "var(--m-kimi)",  x: 446 },
  ];
  const parts = [];
  series.forEach((s) => {
    parts.push(`<rect x="${s.x}" y="8" width="9" height="9" rx="1" fill="${s.col}"/>`);
    parts.push(`<text class="ch-tick ch-tick--strong" x="${s.x + 13}" y="16">${s.lbl}</text>`);
  });

  [0, 25, 50, 75, 100].forEach((t) => {
    const x = xPos(t);
    parts.push(`<line class="ch-grid" x1="${x.toFixed(1)}" y1="${mt - 4}" x2="${x.toFixed(1)}" y2="${yEnd}"/>`);
    parts.push(`<text class="ch-tick" x="${x.toFixed(1)}" y="${yEnd + 16}" text-anchor="middle">${t}%</text>`);
  });

  lbModels.forEach((lm, idx) => {
    const m = MODEL_META[lm.id], y0 = mt + idx * rowH + 4, mi = lm.micro || {};
    parts.push(`<text class="ch-label" x="${ml - 10}" y="${(y0 + 13).toFixed(1)}" text-anchor="end">${esc(m.short)}</text>`);
    parts.push(`<line class="ch-grid" x1="${ml}" y1="${(y0 + rowH - 5).toFixed(1)}" x2="${W - mr}" y2="${(y0 + rowH - 5).toFixed(1)}" opacity="0.4"/>`);
    series.forEach((s, si) => {
      const pct = mi[s.key] || 0, by = y0 + si * 7, bw = Math.max(0, (pct / 100) * pw);
      const tip = `<b>${m.name}</b> · ${s.lbl}<br><b>${mi[s.cnt] ?? 0} / ${mi[s.den] ?? 0}</b> ${isZh ? "通过题" : "passing tasks"} (${pct.toFixed(1)}%)`;
      parts.push(`<g data-tip="${esc(tip)}"><rect x="${ml}" y="${by}" width="${pw}" height="5.5" rx="1" fill="var(--paper-3)" opacity="0.45"/><rect x="${ml}" y="${by}" width="${bw.toFixed(1)}" height="5.5" rx="1" fill="${s.col}"/></g>`);
    });
    parts.push(`<text class="ch-tick" x="${W - mr + 6}" y="${(y0 + 13).toFixed(1)}">${mi.aic ?? 0}/${mi.n ?? 0}</text>`);
  });

  parts.push(`<line class="ch-axis" x1="${ml}" y1="${yEnd}" x2="${W - mr}" y2="${yEnd}"/>`);
  svg.innerHTML = parts.join("");
  bindSvgTooltips(svg);
}

/* ---------- Fig. 7: Failure Anatomy ------------------------------------ */
function renderFailureChart(svg, lbModels) {
  const W = 640, H = 356, ml = 136, mr = 86, mt = 34, rowH = 29, pw = W - ml - mr;
  const yEnd = mt + lbModels.length * rowH;
  const xPos = (cnt) => ml + (Math.max(0, Math.min(115, cnt)) / 115) * pw;
  const l = L();
  const isZh = state.lang === "zh";

  const cats = [
    { key: "edge",    lbl: l.fail_cats[0], col: "#B91C1C", x: 16  },
    { key: "runtime", lbl: l.fail_cats[1], col: "#E06C65", x: isZh ? 126 : 126 },
    { key: "acnum",   lbl: l.fail_cats[2], col: "#7F1D1D", x: isZh ? 250 : 262 },
    { key: "never",   lbl: l.fail_cats[3], col: "#9C988C", x: isZh ? 378 : 406 },
  ];

  const parts = [];
  cats.forEach((c) => {
    parts.push(`<rect x="${c.x}" y="8" width="8" height="8" rx="1" fill="${c.col}"/>`);
    parts.push(`<text class="ch-tick ch-tick--strong" x="${c.x + 12}" y="15.5">${c.lbl}</text>`);
  });

  [0, 25, 50, 75, 100, 115].forEach((t) => {
    const x = xPos(t);
    parts.push(`<line class="ch-grid" x1="${x.toFixed(1)}" y1="${mt - 4}" x2="${x.toFixed(1)}" y2="${yEnd}"/>`);
    parts.push(`<text class="ch-tick" x="${x.toFixed(1)}" y="${yEnd + 16}" text-anchor="middle">${t}</text>`);
  });

  lbModels.forEach((lm, idx) => {
    const m = MODEL_META[lm.id], fb = lm.failure_breakdown || {}, y0 = mt + idx * rowH + 6;
    parts.push(`<text class="ch-label" x="${ml - 10}" y="${(y0 + 11).toFixed(1)}" text-anchor="end">${esc(m.short)}</text>`);
    parts.push(`<rect x="${ml}" y="${y0}" width="${pw}" height="15" rx="1.5" fill="var(--paper-3)" opacity="0.4"/>`);
    let cur = 0;
    cats.forEach((c) => {
      const val = fb[c.key] || 0;
      if (val > 0) {
        const x1 = xPos(cur), w = xPos(cur + val) - x1;
        const tip = `<b>${m.name}</b> · ${c.lbl}<br><b>${val}</b> ${isZh ? "题失败（总计" : "failures ("} ${fb.total}/115${isZh ? "）" : ")"}<br>P(fail | dev pass): <b>${fb.p_fail?.toFixed(1) ?? "—"}%</b> (${fb.post}/${fb.devpass})`;
        parts.push(`<rect x="${x1.toFixed(1)}" y="${y0}" width="${Math.max(1.5, w).toFixed(1)}" height="15" fill="${c.col}" data-tip="${esc(tip)}"/>`);
        cur += val;
      }
    });
    parts.push(`<text class="ch-tick ch-tick--strong" x="${W - mr + 8}" y="${(y0 + 11).toFixed(1)}">${fb.total ?? 0} <tspan fill="var(--ink-4)">(${fb.p_fail?.toFixed(0) ?? 0}%)</tspan></text>`);
  });

  parts.push(`<text class="ch-title" x="${W - mr + 8}" y="16">${esc(l.fail_col_hdr)}</text>`);
  parts.push(`<line class="ch-axis" x1="${ml}" y1="${yEnd}" x2="${W - mr}" y2="${yEnd}"/>`);
  svg.innerHTML = parts.join("");
  bindSvgTooltips(svg);
}

/* ---------- Per-Shape Latency / Speedup / HAP Dot-Plot ----------------- */
function renderLatencyChart(svg, taskDetail, metric = "latency") {
  const runs = taskDetail.model_runs || {};
  const shapeNames = [], shapeSet = new Set();
  for (const mid of MODEL_ORDER) {
    for (const c of (runs[mid]?.per_case || [])) {
      if (!shapeSet.has(c.name)) { shapeSet.add(c.name); shapeNames.push(c.name); }
    }
  }
  if (!shapeNames.length && taskDetail.h100_baseline?.cases) Object.keys(taskDetail.h100_baseline.cases).forEach((k) => shapeNames.push(k));
  if (!shapeNames.length) {
    svg.setAttribute("viewBox", "0 0 800 110");
    svg.innerHTML = `<text class="ch-label" x="400" y="60" text-anchor="middle">${state.lang === "zh" ? "暂无逐 Shape 计时数据。" : "Per-shape telemetry not available."}</text>`;
    return;
  }

  const rows = shapeNames.map((sname) => {
    const entries = {};
    let eagerUs = null, roofUs = null, h100Us = taskDetail.h100_baseline?.cases?.[sname]?.h100_cuda_us || null;
    for (const mid of MODEL_ORDER) {
      const c = (runs[mid]?.per_case || []).find((x) => x.name === sname);
      if (c) {
        if (eagerUs == null && c.ascend_eager_us) eagerUs = c.ascend_eager_us;
        if (roofUs == null && c.roofline_us) roofUs = c.roofline_us;
        if (h100Us == null && c.h100_cuda_us) h100Us = c.h100_cuda_us;
        entries[mid] = c;
      }
    }
    return { name: sname, eagerUs, roofUs, h100Us, entries };
  });

  const W = 800, ml = 188, mr = 32, mt = 32, mb = 36, rowH = 44, H = mt + rows.length * rowH + mb;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

  const vals = [];
  rows.forEach((r) => {
    if (metric === "latency") {
      [r.eagerUs, r.roofUs, r.h100Us].forEach((v) => v > 0 && vals.push(v));
      Object.values(r.entries).forEach((c) => c.ascend_op_us > 0 && vals.push(c.ascend_op_us));
    } else if (metric === "speedup") {
      if (r.eagerUs && r.h100Us) vals.push(r.eagerUs / r.h100Us);
      Object.values(r.entries).forEach((c) => c.speedup_vs_eager > 0 && vals.push(c.speedup_vs_eager));
    } else vals.push(0, 100);
  });

  const isLog = metric !== "hap";
  const minV = isLog ? Math.max(0.1, Math.min(...vals, 1) * 0.65) : 0;
  const maxV = isLog ? Math.max(...vals, 10) * 1.45 : 100;
  const xPos = (v) => !isLog ? ml + (Math.max(0, Math.min(100, v)) / 100) * (W - ml - mr)
    : ml + ((Math.log10(Math.max(minV, v)) - Math.log10(minV)) / Math.max(0.01, Math.log10(maxV) - Math.log10(minV))) * (W - ml - mr);

  let ticks = !isLog ? [0, 25, 50, 75, 100] : [0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 50000].filter((t) => t >= minV * 0.9 && t <= maxV * 1.05);
  if (isLog && ticks.length > 7) ticks = ticks.filter((_, i) => i % 2 === 0);

  const yEnd = mt + rows.length * rowH, isZh = state.lang === "zh";
  const parts = [];
  const axisLabel = metric === "latency" ? (isZh ? "延迟 (µs, LOG₁₀ · 越左越快)" : "LATENCY (µs, LOG₁₀ · LEFT IS FASTER)")
    : metric === "speedup" ? (isZh ? "相对 PyTorch Eager 加速比 (×, LOG₁₀ · 越右越快)" : "SPEEDUP VS PYTORCH EAGER (×, LOG₁₀ · RIGHT IS FASTER)")
    : (isZh ? "硬件屋顶线利用率 HAP (%)" : "HARDWARE-ACHIEVABLE PERFORMANCE (% OF ROOFLINE)");
  parts.push(`<text class="ch-title" style="text-transform:none" x="${ml}" y="16">${axisLabel}</text>`);

  ticks.forEach((t) => {
    const x = xPos(t);
    parts.push(`<line class="ch-grid" x1="${x.toFixed(1)}" y1="${mt - 4}" x2="${x.toFixed(1)}" y2="${yEnd}"/>`);
    const lbl = metric === "latency" ? (t >= 1000 ? `${t / 1000}ms` : `${t}µs`) : metric === "speedup" ? `${t}×` : `${t}%`;
    parts.push(`<text class="ch-tick" x="${x.toFixed(1)}" y="${yEnd + 18}" text-anchor="middle">${lbl}</text>`);
  });

  const h100Label = taskDetail.world_size > 1 ? "4× H100 SXM5 NVLink" : "NVIDIA H100 SXM5";
  rows.forEach((r, idx) => {
    const cy = mt + idx * rowH + rowH / 2;
    const shortName = r.name.length > 24 ? r.name.slice(0, 22) + "…" : r.name;
    parts.push(`<line class="ch-grid" x1="${ml}" y1="${cy}" x2="${W - mr}" y2="${cy}"/>`);
    parts.push(`<text class="ch-label" x="0" y="${cy + 3.5}" data-tip="<b>${esc(r.name)}</b>">${esc(shortName)}</text>`);
    if (metric === "latency") {
      if (r.roofUs && r.eagerUs) {
        const rx = xPos(r.roofUs), ex = xPos(r.eagerUs);
        parts.push(`<line class="ch-connector--strong" x1="${rx.toFixed(1)}" y1="${cy}" x2="${ex.toFixed(1)}" y2="${cy}" opacity="0.45"/>`);
        parts.push(`<g data-tip="<b>Roofline</b><br>${esc(r.name)}<br>${fmtUs(r.roofUs)}"><line x1="${rx.toFixed(1)}" y1="${cy - 8}" x2="${rx.toFixed(1)}" y2="${cy + 8}" stroke="var(--ink)" stroke-width="2"/><line x1="${rx.toFixed(1)}" y1="${cy - 8}" x2="${(rx + 4).toFixed(1)}" y2="${cy - 8}" stroke="var(--ink)" stroke-width="1.2"/><line x1="${rx.toFixed(1)}" y1="${cy + 8}" x2="${(rx + 4).toFixed(1)}" y2="${cy + 8}" stroke="var(--ink)" stroke-width="1.2"/></g>`);
        parts.push(`<circle cx="${ex.toFixed(1)}" cy="${cy}" r="4.2" fill="var(--ink-4)" stroke="var(--surface)" stroke-width="1.5" data-tip="<b>PyTorch NPU Eager</b><br>${esc(r.name)}<br>${fmtUs(r.eagerUs)}"/>`);
      }
      if (r.h100Us) parts.push(`<g data-tip="<b>${h100Label}</b><br>${esc(r.name)}<br>${fmtUs(r.h100Us)}">${svgMarker("cross", xPos(r.h100Us), cy, 4.8)}</g>`);
    } else if (metric === "speedup" && r.eagerUs && r.h100Us) {
      const hsp = r.eagerUs / r.h100Us;
      parts.push(`<g data-tip="<b>${h100Label}</b><br>${esc(r.name)}<br>${fmtX(hsp)}× (${fmtUs(r.h100Us)})">${svgMarker("cross", xPos(hsp), cy, 4.8)}</g>`);
    }
    [...MODEL_ORDER].reverse().forEach((mid) => {
      const c = r.entries[mid];
      if (!c) return;
      const m = MODEL_META[mid], val = metric === "latency" ? c.ascend_op_us : metric === "speedup" ? c.speedup_vs_eager : c.hap_pct;
      if (val == null || (isLog && val <= 0)) return;
      const tip = `<b>${m.name}</b> · ${esc(r.name)}<br>Ascend: ${fmtUs(c.ascend_op_us)} (${fmtX(c.speedup_vs_eager)}× eager)<br>HAP: ${c.hap_pct?.toFixed(1) ?? "—"}% · Roofline ${fmtUs(c.roofline_us)}${c.h100_cuda_us ? `<br>H100 SXM5: ${fmtUs(c.h100_cuda_us)} (vs H100 ${fmtX(c.h100_over_ascend)}×)` : ""}`;
      parts.push(`<g class="${m.cls}" data-tip="${esc(tip)}">${svgMarker(m.shape, xPos(val), cy, 4.8)}</g>`);
    });
  });

  parts.push(`<line class="ch-axis" x1="${ml}" y1="${yEnd}" x2="${W - mr}" y2="${yEnd}"/>`);
  svg.innerHTML = parts.join("");
  bindSvgTooltips(svg);
}

/* ---------- Trajectory Studio: Zero-Lag GPU-Transformed Scrubbing ------ */
function updateScrubberTransform(tSec) {
  const meta = state.studioCurveMeta;
  if (!meta) return;
  const scrubG = document.getElementById("curve-scrubber");
  if (!scrubG) return;
  if (tSec == null) { scrubG.style.display = "none"; return; }
  const x = meta.ml + (Math.max(0, Math.min(meta.maxTime, tSec)) / meta.maxTime) * (meta.devRight - meta.ml);
  scrubG.style.display = "block";
  scrubG.setAttribute("transform", `translate(${x.toFixed(1)}, 0)`);
  const txt = scrubG.querySelector("text");
  if (txt) txt.textContent = fmtTime(tSec);
}

function renderTrajectoryCurve({
  svg, taskDetail, visibleModels, focusModel, selectedOptIdx, scrubSec, onSelectMarker, onScrub, onDragSnap,
}) {
  const W = 1320, H = 472, ml = 62, mt = 26, devRight = 1094, verifyX0 = 1114, verifyX1 = 1206, finalX = 1160;
  const spTop = mt, spBot = 268, failTop = 280, failBot = 298, hapTop = 328, hapBot = 430;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

  const budgetSec = (taskDetail.budget_min || 20) * 60;
  const runs = taskDetail.model_runs || {};
  const series = visibleModels.map((mid) => {
    const run = runs[mid], trace = run?.opt_trace || [];
    return { mid, run, trace, maxT: Math.max(budgetSec, ...trace.map((p) => p.t || 0)) };
  });

  const maxTime = Math.max(budgetSec, ...series.map((s) => s.maxT)) * 1.03;
  state.studioCurveMeta = { W, ml, devRight, maxTime, spTop };

  const oracleSp = taskDetail.oracle_speedup || 0;
  const h100Sp = (taskDetail.oracle_h100_ratio && oracleSp) ? oracleSp / taskDetail.oracle_h100_ratio : null;

  const allSps = [];
  if (oracleSp > 0) allSps.push(oracleSp);
  if (h100Sp && h100Sp < oracleSp * 40) allSps.push(h100Sp);
  series.forEach((s) => {
    s.trace.forEach((p) => { if (p.ok && p.sp > 0) allSps.push(p.sp); if (p.best_sp > 0) allSps.push(p.best_sp); });
    if (s.run?.pass && s.run?.speedup > 0) allSps.push(s.run.speedup);
  });

  const maxSp = niceMax(Math.max(...allSps, 2) * 1.15);
  const xPos = (t) => ml + (Math.max(0, Math.min(maxTime, t)) / maxTime) * (devRight - ml);
  const ySp = (v) => spBot - (Math.max(0, Math.min(maxSp, v)) / maxSp) * (spBot - spTop);
  const yHap = (v) => hapBot - (Math.max(0, Math.min(100, v)) / 100) * (hapBot - hapTop);
  const isZh = state.lang === "zh";

  const parts = [];
  parts.push(`<text class="ch-title" style="text-transform:none" x="${ml}" y="14">${isZh ? "Eager 加速比 (×)  ·  " : "SPEEDUP VS EAGER (×)  ·  "}<tspan fill="var(--ink-2)">dev_bench.py ${isZh ? "可见子集" : "subset"}</tspan></text>`);
  parts.push(`<text class="ch-title" style="text-transform:none" x="${ml}" y="${hapTop - 10}">${isZh ? "硬件利用率 HAP (%)  ·  " : "HARDWARE-ACHIEVABLE PERFORMANCE (HAP %)  ·  "}<tspan fill="var(--ink-2)">dev_bench.py ${isZh ? "可见子集" : "subset"}</tspan></text>`);
  parts.push(`<text class="ch-title" x="${devRight}" y="${H - 6}" text-anchor="end">${isZh ? "固定时间优化预算 (分钟)" : "Wall-clock optimization budget (min)"}</text>`);

  parts.push(`<rect x="${verifyX0}" y="${spTop}" width="${verifyX1 - verifyX0}" height="${spBot - spTop}" fill="var(--paper-2)" opacity="0.72" rx="2"/>`);
  parts.push(`<rect x="${verifyX0}" y="${hapTop}" width="${verifyX1 - verifyX0}" height="${hapBot - hapTop}" fill="var(--paper-2)" opacity="0.72" rx="2"/>`);
  parts.push(`<line x1="${verifyX0}" y1="${spTop - 4}" x2="${verifyX0}" y2="${hapBot + 4}" stroke="var(--ink-4)" stroke-width="1" stroke-dasharray="3 3"/>`);
  parts.push(`<text class="ch-title" x="${finalX}" y="14" text-anchor="middle" fill="var(--ink)">FINAL VERIFY</text>`);
  parts.push(`<text class="ch-tick ch-tick--strong" x="${finalX}" y="${hapBot + 18}" text-anchor="middle">${isZh ? "完整盲测" : "Full suite"}</text>`);
  parts.push(`<text class="ch-tick" x="${finalX}" y="${H - 6}" text-anchor="middle">verify.py</text>`);

  const spStep = maxSp / 4;
  for (let i = 0; i <= 4; i++) {
    const v = spStep * i, y = ySp(v);
    parts.push(`<line class="ch-grid" x1="${ml}" y1="${y.toFixed(1)}" x2="${verifyX1}" y2="${y.toFixed(1)}"/>`);
    parts.push(`<text class="ch-tick" x="${ml - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${v === 0 ? "0" : fmtX(v)}×</text>`);
  }
  [0, 50, 100].forEach((v) => {
    const y = yHap(v);
    parts.push(`<line class="ch-grid" x1="${ml}" y1="${y.toFixed(1)}" x2="${verifyX1}" y2="${y.toFixed(1)}"/>`);
    parts.push(`<text class="ch-tick" x="${ml - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${v}%</text>`);
  });

  const budgetMin = Math.round(budgetSec / 60);
  const stepMin = budgetMin <= 20 ? 5 : budgetMin <= 45 ? 10 : budgetMin <= 90 ? 15 : 20;
  for (let m = 0; m <= Math.ceil(maxTime / 60); m += stepMin) {
    const x = xPos(m * 60);
    if (x > devRight + 2) break;
    parts.push(`<line class="ch-grid ch-grid--v" x1="${x.toFixed(1)}" y1="${spTop}" x2="${x.toFixed(1)}" y2="${spBot}"/>`);
    parts.push(`<line class="ch-grid ch-grid--v" x1="${x.toFixed(1)}" y1="${hapTop}" x2="${x.toFixed(1)}" y2="${hapBot}"/>`);
    parts.push(`<text class="ch-tick" x="${x.toFixed(1)}" y="${hapBot + 18}" text-anchor="middle">${m}m</text>`);
  }

  const bx = xPos(budgetSec);
  parts.push(`<line x1="${bx.toFixed(1)}" y1="${spTop}" x2="${bx.toFixed(1)}" y2="${hapBot}" stroke="var(--ink-5)" stroke-width="1" stroke-dasharray="3 3"/>`);
  parts.push(`<text class="ch-tick" x="${(bx - 4).toFixed(1)}" y="${spTop + 11}" text-anchor="end">${isZh ? "预算" : "budget"} ${budgetMin}m</text>`);

  parts.push(`<rect class="ch-faillane" x="${ml}" y="${failTop}" width="${verifyX1 - ml}" height="${failBot - failTop}" rx="1"/>`);
  parts.push(`<text class="ch-tick" x="${ml - 8}" y="${failTop + 12}" text-anchor="end">${isZh ? "失败" : "fails"}</text>`);

  if (oracleSp > 0 && oracleSp <= maxSp) {
    const oy = ySp(oracleSp);
    parts.push(`<line class="ch-ref-oracle" x1="${ml}" y1="${oy.toFixed(1)}" x2="${verifyX1}" y2="${oy.toFixed(1)}"/>`);
    parts.push(`<text class="ch-ref-label ch-ref-label--oracle ch-knock" x="${verifyX1 + 8}" y="${(oy + 3.5).toFixed(1)}">Oracle ${fmtX(oracleSp)}×</text>`);
  }
  if (h100Sp && h100Sp > 0 && h100Sp <= maxSp) {
    const hy = ySp(h100Sp);
    parts.push(`<line class="ch-ref-h100" x1="${ml}" y1="${hy.toFixed(1)}" x2="${verifyX1}" y2="${hy.toFixed(1)}"/>`);
    parts.push(`<text class="ch-ref-label ch-ref-label--h100 ch-knock" x="${verifyX1 + 8}" y="${(hy + 3.5).toFixed(1)}">H100 ${fmtX(h100Sp)}×</text>`);
  }

  const orderedSeries = [...series.filter((s) => s.mid !== focusModel), ...series.filter((s) => s.mid === focusModel)];
  const placedFinalY = [];
  const resolveLabelY = (y) => {
    let ry = y;
    for (let tries = 0; tries < 10; tries++) {
      if (placedFinalY.every((py) => Math.abs(py - ry) >= 14)) break;
      ry += (tries % 2 === 0 ? -14 : 14);
    }
    ry = Math.max(spTop + 12, Math.min(spBot - 4, ry));
    placedFinalY.push(ry);
    return ry;
  };

  orderedSeries.forEach((s, sOrderIdx) => {
    const m = MODEL_META[s.mid], isFocus = s.mid === focusModel, muted = visibleModels.length > 1 && !isFocus;
    const pts = s.trace, run = s.run, okPts = pts.filter((p) => p.ok && p.sp > 0);
    let devEndX = null, devEndSpY = null, devEndHapY = null, devBestSp = null, devBestHap = null;

    if (okPts.length > 0) {
      let spPath = "", hapPath = "", bestSoFar = 0, bestHapSoFar = 0, prevX = null, prevY = null, prevHY = null;
      okPts.forEach((p, i) => {
        const x = xPos(p.t);
        bestSoFar = Math.max(bestSoFar, p.best_sp || p.sp);
        if (p.hap != null) bestHapSoFar = Math.max(bestHapSoFar, p.hap);
        const y = ySp(bestSoFar), hy = yHap(bestHapSoFar);
        if (i === 0) { spPath = `M${x.toFixed(1)},${spBot} L${x.toFixed(1)},${y.toFixed(1)}`; hapPath = `M${x.toFixed(1)},${hapBot} L${x.toFixed(1)},${hy.toFixed(1)}`; }
        else { spPath += ` L${x.toFixed(1)},${prevY.toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}`; hapPath += ` L${x.toFixed(1)},${prevHY.toFixed(1)} L${x.toFixed(1)},${hy.toFixed(1)}`; }
        prevX = x; prevY = y; prevHY = hy;
      });
      const endX = xPos(Math.min(maxTime, Math.max(run?.wall_sec || 0, okPts[okPts.length - 1].t)));
      if (endX > prevX) { spPath += ` L${endX.toFixed(1)},${prevY.toFixed(1)}`; hapPath += ` L${endX.toFixed(1)},${prevHY.toFixed(1)}`; }
      devEndX = Math.max(prevX, endX); devEndSpY = prevY; devEndHapY = prevHY; devBestSp = bestSoFar; devBestHap = bestHapSoFar;

      const areaD = `${spPath} L${devEndX.toFixed(1)},${spBot} L${xPos(okPts[0].t).toFixed(1)},${spBot} Z`;
      parts.push(`<g class="${m.cls}" style="opacity:${muted ? 0.68 : 1}">
        ${isFocus ? `<path class="ch-area" d="${areaD}"/>` : ""}
        <path class="ch-line ${muted ? "ch-line--thin" : ""}" style="${muted ? "stroke-width:1.5" : ""}" d="${spPath}"/>
        <path class="ch-line ch-line--thin" d="${hapPath}"/>
      </g>`);
    }

    pts.forEach((p, idx) => {
      const x = xPos(p.t), isSelected = isFocus && selectedOptIdx === idx;
      if (!p.ok) {
        if (!isFocus && visibleModels.length > 2) return;
        const fy = (failTop + failBot) / 2;
        parts.push(`<g class="${m.cls}" data-marker="${s.mid}:${idx}" data-tip="<b>${m.name}</b> · ${fmtTime(p.t)}<br><span style=&quot;color:#EF7D72&quot;>dev_bench.py FAIL</span> (rc=${p.rc ?? 1})"><circle class="ch-fail" cx="${x.toFixed(1)}" cy="${fy.toFixed(1)}" r="${isSelected ? 5.2 : 3.6}"/></g>`);
        return;
      }
      const y = ySp(p.sp), hy = p.hap != null ? yHap(p.hap) : null;
      const tip = `<b>${m.name}</b> · ${fmtTime(p.t)} ${p.best ? "· ★ NEW BEST" : ""}<br>Speedup: <b>${fmtX(p.sp)}×</b> · HAP ${p.hap != null ? p.hap.toFixed(1) + "%" : "—"}`;
      if (p.best) {
        parts.push(`<g class="${m.cls}" data-marker="${s.mid}:${idx}" data-tip="${esc(tip)}" style="cursor:pointer;opacity:${muted ? 0.62 : 1}">
          ${isFocus ? `<circle class="ch-halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isSelected ? 13 : 9.5}"/>` : ""}
          <circle class="ch-dot--best" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isSelected ? 6 : 4.2}"/>
          ${hy != null ? `<circle class="ch-dot" cx="${x.toFixed(1)}" cy="${hy.toFixed(1)}" r="${isSelected ? 4.2 : 2.8}"/>` : ""}
        </g>`);
      } else if (isFocus) {
        parts.push(`<g class="${m.cls}" data-marker="${s.mid}:${idx}" data-tip="${esc(tip)}" style="cursor:pointer"><circle class="ch-dot--hollow" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isSelected ? 4.5 : 3.2}"/></g>`);
      }
    });

    if (run) {
      const isFinalSelected = isFocus && selectedOptIdx === "final";
      const fx = finalX + (isFocus ? 0 : ((sOrderIdx % 5) - 2) * 5);
      if (run.pass && run.speedup > 0) {
        const fySp = ySp(run.speedup), fyHap = run.hap_pct != null ? yHap(run.hap_pct) : null;
        const tip = `<b>${m.name} · ◆ FINAL VERIFIED</b><br>Verified: <b>${fmtX(run.speedup)}×</b> · NormScore <b>${(run.norm_score ?? 0).toFixed(1)}</b> · HAP <b>${run.hap_pct != null ? run.hap_pct.toFixed(1) + "%" : "—"}</b>`;
        if (devEndX != null) {
          parts.push(`<g class="${m.cls}" style="opacity:${muted ? 0.5 : 0.85}"><line x1="${devEndX.toFixed(1)}" y1="${devEndSpY.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fySp.toFixed(1)}" stroke="var(--c)" stroke-width="${isFocus ? 1.5 : 1.0}" stroke-dasharray="2.5 2.5"/>${fyHap != null && devEndHapY != null ? `<line x1="${devEndX.toFixed(1)}" y1="${devEndHapY.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fyHap.toFixed(1)}" stroke="var(--c)" stroke-width="1.0" stroke-dasharray="2.5 2.5"/>` : ""}</g>`);
        }
        const rDiam = isFinalSelected ? 7.2 : (isFocus ? 6.0 : 4.5), lblY = resolveLabelY(fySp + 3.5);
        parts.push(`<g class="${m.cls}" data-marker="${s.mid}:final" data-tip="${esc(tip)}" style="cursor:pointer;opacity:${muted ? 0.8 : 1}">
          ${isFocus ? `<circle class="ch-halo" cx="${fx.toFixed(1)}" cy="${fySp.toFixed(1)}" r="${isFinalSelected ? 14 : 11}"/>` : ""}
          ${svgMarker("diamond", fx, fySp, rDiam, "ch-dot--best")}
          ${fyHap != null ? svgMarker("diamond", fx, fyHap, isFinalSelected ? 5.0 : 3.8, "ch-dot") : ""}
          ${(isFocus || visibleModels.length <= 5) ? `<text class="${isFocus ? "ch-value" : "ch-tick"} ch-knock" x="${(fx + rDiam + 5).toFixed(1)}" y="${lblY.toFixed(1)}" fill="var(--c)">${fmtX(run.speedup)}×</text>` : ""}
        </g>`);
      } else {
        const fyFail = (failTop + failBot) / 2;
        const tip = `<b>${m.name} · ✕ FINAL VERIFY FAIL</b><br><span style="color:#EF7D72">${esc(run.failure_category || "fail")}</span>`;
        if (devEndX != null) parts.push(`<line x1="${devEndX.toFixed(1)}" y1="${devEndSpY.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fyFail.toFixed(1)}" stroke="var(--fail)" stroke-width="1.1" stroke-dasharray="2.5 2.5" opacity="0.6"/>`);
        parts.push(`<g class="${m.cls}" data-marker="${s.mid}:final" data-tip="${esc(tip)}" style="cursor:pointer">
          <polygon points="${fx.toFixed(1)},${(fyFail - 5.5).toFixed(1)} ${(fx + 5.5).toFixed(1)},${fyFail.toFixed(1)} ${fx.toFixed(1)},${(fyFail + 5.5).toFixed(1)} ${(fx - 5.5).toFixed(1)},${fyFail.toFixed(1)}" fill="var(--surface)" stroke="var(--fail)" stroke-width="${isFinalSelected ? 2.4 : 1.7}"/>
          <line x1="${(fx - 2.4).toFixed(1)}" y1="${(fyFail - 2.4).toFixed(1)}" x2="${(fx + 2.4).toFixed(1)}" y2="${(fyFail + 2.4).toFixed(1)}" stroke="var(--fail)" stroke-width="1.3"/>
          <line x1="${(fx + 2.4).toFixed(1)}" y1="${(fyFail - 2.4).toFixed(1)}" x2="${(fx - 2.4).toFixed(1)}" y2="${(fyFail + 2.4).toFixed(1)}" stroke="var(--fail)" stroke-width="1.3"/>
        </g>`);
      }
    }
  });

  parts.push(`<line class="ch-axis" x1="${ml}" y1="${spBot}" x2="${verifyX1}" y2="${spBot}"/>`);
  parts.push(`<line class="ch-axis" x1="${ml}" y1="${hapBot}" x2="${verifyX1}" y2="${hapBot}"/>`);

  // GPU-composited scrubber: single translate(x, 0) transform!
  const initX = scrubSec != null ? xPos(scrubSec) : ml;
  parts.push(`<g id="curve-scrubber" transform="translate(${initX.toFixed(1)}, 0)" style="display:${scrubSec != null ? "block" : "none"}">
    <line class="ch-scrub" x1="0" y1="${spTop}" x2="0" y2="${hapBot}"/>
    <g class="ch-scrub-chip" transform="translate(0, ${spTop})">
      <rect x="-24" y="-17" width="48" height="16" rx="2"/>
      <text x="0" y="-5.5" text-anchor="middle">${fmtTime(scrubSec ?? 0)}</text>
    </g>
  </g>`);

  // Hit plane sits behind markers so markers remain directly clickable
  parts.push(`<rect id="curve-hit" x="${ml}" y="${spTop}" width="${devRight - ml}" height="${hapBot - spTop}" fill="transparent" style="pointer-events:all"/>`);
  svg.innerHTML = parts.join("");
  bindSvgTooltips(svg);

  svg.querySelectorAll("[data-marker]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      const [mid, idxStr] = el.dataset.marker.split(":");
      onSelectMarker(mid, idxStr === "final" ? "final" : parseInt(idxStr, 10));
    });
  });

  const hit = svg.querySelector("#curve-hit");
  const firstMarker = svg.querySelector("[data-marker]");
  if (hit && firstMarker) svg.insertBefore(hit, firstMarker);

  // Zero-lag pointer drag + hover scrubbing with cached rect & rAF throttle!
  if (hit) {
    const wrap = document.getElementById("curve-svgwrap");
    let cachedRect = null;
    let dragging = false;
    let rafId = null;
    let pendingClientX = null;

    const clientXToSec = (clientX) => {
      if (!cachedRect || cachedRect.width <= 0) cachedRect = svg.getBoundingClientRect();
      const svgX = ((clientX - cachedRect.left) / cachedRect.width) * W;
      const frac = Math.max(0, Math.min(1, (svgX - ml) / (devRight - ml)));
      return frac * maxTime;
    };

    const flushFrame = () => {
      rafId = null;
      if (pendingClientX == null) return;
      const t = clientXToSec(pendingClientX);
      pendingClientX = null;
      updateScrubberTransform(t);
      onScrub(t);
      if (dragging) onDragSnap(t, false);
    };

    const schedule = (clientX) => {
      pendingClientX = clientX;
      if (!rafId) rafId = requestAnimationFrame(flushFrame);
    };

    hit.addEventListener("pointerenter", () => { cachedRect = svg.getBoundingClientRect(); });
    hit.addEventListener("pointerdown", (evt) => {
      evt.preventDefault();
      cachedRect = svg.getBoundingClientRect();
      dragging = true;
      wrap?.classList.add("is-dragging");
      try { hit.setPointerCapture(evt.pointerId); } catch {}
      const t = clientXToSec(evt.clientX);
      updateScrubberTransform(t);
      onScrub(t);
      onDragSnap(t, true);
    });
    hit.addEventListener("pointermove", (evt) => {
      schedule(evt.clientX);
    });
    const endDrag = (evt) => {
      if (!dragging) return;
      dragging = false;
      wrap?.classList.remove("is-dragging");
      try { hit.releasePointerCapture(evt.pointerId); } catch {}
      const t = clientXToSec(evt.clientX);
      updateScrubberTransform(t);
      onScrub(t);
      onDragSnap(t, true);
    };
    hit.addEventListener("pointerup", endDrag);
    hit.addEventListener("pointercancel", endDrag);
  }
}

/* ---------- Math & Helpers --------------------------------------------- */
function geomean(vals) {
  const pos = vals.filter((v) => v != null && isFinite(v) && v > 0);
  return pos.length ? Math.exp(pos.reduce((acc, v) => acc + Math.log(v), 0) / pos.length) : null;
}
function mean(vals) {
  const arr = vals.filter((v) => v != null && isFinite(v));
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
}
function humanTitle(taskId) {
  return taskId.replace(/^l\d-/, "").split("-").map((w) => {
    const upper = {
      llm: "LLM", kv: "KV", fp8: "FP8", int8: "INT8", qk: "QK", mla: "MLA",
      moe: "MoE", rope: "RoPE", rmsnorm: "RMSNorm", silu: "SiLU", swiglu: "SwiGLU",
      pcen: "PCEN", dit: "DiT", adaln: "AdaLN", fft: "FFT", nv12: "NV12", rgb: "RGB",
      rbf: "RBF", csr: "CSR", spmm: "SpMM", sh: "SH", "2d": "2D", "3d": "3D", "4d": "4D",
      fape: "FAPE", lj: "LJ", pme: "PME", wht: "WHT", w4a16: "W4A16", w8a8: "W8A8",
      fdtd: "FDTD", pml: "PML", hc: "HC", amr: "AMR", ipa: "IPA", se3: "SE(3)",
      lut: "LUT", gemm: "GEMM", ccl: "CCL", dft: "DFT", eri: "ERI", cg: "CG", tp: "TP",
      msda: "MSDA", dsa: "DSA", mqa: "MQA", eda: "EDA", mc: "MC", fsm: "FSM",
      gdn: "GDN", mtp: "MTP", "2dgs": "2DGS", kda: "KDA", ssd: "SSD", fmm: "FMM",
      m2l: "M2L", fem: "FEM", lbm: "LBM", d3q19: "D3Q19", sph: "SPH", fps: "FPS",
      raft: "RAFT", rans: "rANS", sgm: "SGM", dp: "DP", sar: "SAR", dtw: "DTW",
      cuda: "CUDA", nn: "NN", llsa: "LLSA", vsa: "VSA", crf: "CRF", dcp: "DCP",
      lse: "LSE", dp4: "DP4", ep4: "EP4", pp4: "PP4", sp4: "SP4", tp4: "TP4",
      a2a: "All-to-All", cfd: "CFD", ar: "AllReduce", qkv: "QKV", hccs: "HCCS",
      topk: "Top-K", l2norm: "L2Norm", conv3d: "Conv3D", zloss: "Z-Loss",
    };
    return upper[w] || (w.charAt(0).toUpperCase() + w.slice(1));
  }).join(" ");
}

/* ---------- Chunk Loading ---------------------------------------------- */
function loadScriptChunk(relUrl, chunkKey) {
  window.__C2A_CHUNKS__ = window.__C2A_CHUNKS__ || {};
  if (chunkKey in window.__C2A_CHUNKS__) return Promise.resolve(window.__C2A_CHUNKS__[chunkKey]);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = relUrl; s.async = true;
    s.onload = () => { s.remove(); resolve(window.__C2A_CHUNKS__[chunkKey] ?? null); };
    s.onerror = () => { s.remove(); resolve(null); };
    document.head.appendChild(s);
  });
}
async function loadTaskDetail(tid) {
  if (state.detailCache.has(tid)) return state.detailCache.get(tid);
  const data = await loadScriptChunk(`./data/tasks_detail/${tid}.js`, `detail:${tid}`);
  if (!data) throw new Error(`Missing task detail chunk: ${tid}`);
  state.detailCache.set(tid, data);
  return data;
}
async function loadTrajectory(tid, mid) {
  const key = `${tid}__${mid}`;
  if (state.trajCache.has(key)) return state.trajCache.get(key);
  const data = await loadScriptChunk(`./data/trajectories/${key}.js`, `traj:${key}`);
  state.trajCache.set(key, data);
  return data;
}

/* ---------- Language Switching (Zero Mixing) --------------------------- */
function applyStaticTranslations() {
  const l = L();
  document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
  document.title = l.doc_title;

  document.querySelectorAll("#lang-toggle button").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.lang === state.lang);
  });
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = l[el.dataset.i18n];
    if (typeof v === "string") el.textContent = v;
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const v = l[el.dataset.i18nHtml];
    if (typeof v === "string") el.innerHTML = v;
  });

  // Search placeholders
  const ts = document.getElementById("task-search");
  if (ts) ts.placeholder = l.search_ph;
  const ps = document.getElementById("picker-search");
  if (ps) ps.placeholder = l.picker_ph;

  // Architecture strip
  document.getElementById("arch-strip").innerHTML = l.arch.map(([no, title, meta], i) => `
    <div class="arch__node ${i === 1 ? "arch__node--accent" : ""}">
      <div class="arch__no">${no}</div>
      <div class="arch__title">${title}</div>
      <div class="arch__meta">${meta}</div>
    </div>
  `).join("");

  // Leaderboard dropdowns
  const lbLvl = document.getElementById("lb-level-filter");
  lbLvl.innerHTML = `<option value="ALL">${esc(l.all_levels)}</option>` +
    LEVEL_INFO.map((lv) => `<option value="${lv.id}">${lv.id} · ${esc(lvlName(lv))} (${lv.n})</option>`).join("");
  lbLvl.value = state.lbLevel;

  const lbDom = document.getElementById("lb-domain-filter");
  const byDom = state.meta?.by_domain || {};
  lbDom.innerHTML = `<option value="ALL">${esc(l.all_domains)}</option>` +
    Object.keys(DOMAIN_CODES).map((dm) => `<option value="${esc(dm)}">${esc(domLabel(dm))} (${byDom[dm] || 0})</option>`).join("");
  lbDom.value = state.lbDomain;

  // Leaderboard table headers
  document.getElementById("lb-thead").innerHTML = `<tr>
    <th style="width:42px">#</th>
    <th>${esc(l.th_model)}</th>
    <th class="r th-sort" data-sort="norm_score">${esc(l.th_norm)}<span class="th-sub">${esc(l.th_norm_sub)}</span></th>
    <th class="th-sort" data-sort="pass_rate">${esc(l.th_pass)}<span class="th-sub">${esc(l.th_pass_sub)}</span></th>
    <th class="r th-sort" data-sort="geomean_speedup">${esc(l.th_spd)}<span class="th-sub">${esc(l.th_spd_sub)}</span></th>
    <th class="r th-sort col-hap" data-sort="mean_hap_pct">${esc(l.th_hap)}<span class="th-sub">${esc(l.th_hap_sub)}</span></th>
    <th class="th-sort col-parity" data-sort="geomean_h100_ratio">${esc(l.th_h100)}<span class="th-sub">${esc(l.th_h100_sub)}</span></th>
    <th class="r th-sort col-tokens" data-sort="cost_total">${esc(l.th_cost)}<span class="th-sub">${esc(l.th_cost_sub)}</span></th>
  </tr>`;
  document.querySelectorAll("#lb-table th.th-sort").forEach((th) => {
    th.addEventListener("click", () => {
      const k = th.dataset.sort;
      if (state.lbSortKey === k) state.lbSortAsc = !state.lbSortAsc;
      else { state.lbSortKey = k; state.lbSortAsc = (k === "cost_total"); }
      renderLeaderboardSection();
    });
  });

  // Evolution table headers
  const eth = l.evo_th;
  document.getElementById("evo-thead").innerHTML = `<tr>
    <th>${esc(eth[0])}</th>
    <th class="r">${esc(eth[1])}<span class="th-sub">${esc(eth[2])}</span></th>
    <th class="r">${esc(eth[3])}<span class="th-sub">${esc(eth[4])}</span></th>
    <th class="r">${esc(eth[5])}<span class="th-sub">${esc(eth[6])}</span></th>
    <th class="r">${esc(eth[7])}<span class="th-sub">${esc(eth[8])}</span></th>
  </tr>`;

  // Tasks domain pills
  const domPills = document.getElementById("dom-pills");
  domPills.innerHTML = `<span class="filter-group__label">${esc(l.flt_domain)}</span>
    <button class="pill ${state.filterDom === "ALL" ? "is-active" : ""}" data-dom="ALL">${esc(l.flt_all)}</button>` +
    Object.keys(DOMAIN_CODES).map((dm) => {
      const info = DOMAIN_CODES[dm];
      const lbl = state.lang === "zh" ? info.pill_zh : info.pill_en;
      return `<button class="pill ${state.filterDom === dm ? "is-active" : ""}" data-dom="${esc(dm)}">${esc(lbl)} <span class="num">${byDom[dm] || 0}</span></button>`;
    }).join("");
  domPills.querySelectorAll(".pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filterDom = btn.dataset.dom;
      domPills.querySelectorAll(".pill").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderTasksTable();
    });
  });

  // Tasks status & sort dropdowns
  const stSel = document.getElementById("task-status-filter");
  stSel.innerHTML = `
    <option value="ALL">${esc(l.st_all)}</option>
    <option value="ALL_PASS">${esc(l.st_all10)}</option>
    <option value="TOP4_PASS">${esc(l.st_top4)}</option>
    <option value="ANY_FAIL">${esc(l.st_fail)}</option>
    <option value="BEAT_H100">${esc(l.st_h100)}</option>
  `;
  stSel.value = state.filterStatus;

  const sortSel = document.getElementById("task-sort");
  sortSel.innerHTML = `
    <option value="index">${esc(l.sort_idx)}</option>
    <option value="best_agent">${esc(l.sort_best)}</option>
    <option value="oracle">${esc(l.sort_or)}</option>
    <option value="h100">${esc(l.sort_h100)}</option>
    <option value="pass_cnt">${esc(l.sort_hard)}</option>
  `;
  sortSel.value = state.taskSort;

  // Tasks table headers
  const tth = l.t_th;
  document.getElementById("tasks-thead").innerHTML = `<tr>
    <th style="top:0">${esc(tth[0])}</th>
    <th style="top:0">${esc(tth[1])}</th>
    <th style="top:0" class="col-hide-sm">${esc(tth[2])}</th>
    <th style="top:0" class="col-hide-sm">${esc(tth[3])}</th>
    <th style="top:0">${esc(tth[4])}</th>
    <th style="top:0" class="r col-hide-sm">${esc(tth[5])}</th>
    <th style="top:0" class="r">${esc(tth[6])}</th>
    <th style="top:0" class="r col-hide-sm">${esc(tth[7])}<span class="th-sub">${esc(tth[8])}</span></th>
    <th style="top:0">${esc(tth[9])}<span class="th-sub">${esc(tth[10])}</span></th>
    <th style="top:0" class="r">${esc(tth[11])}</th>
    <th style="top:0" class="col-hide-sm">${esc(tth[12])}</th>
  </tr>`;

  // Footer
  document.getElementById("footer-inner").innerHTML = `
    <div class="footer__grid">
      <div>
        <div class="brand">
          <span class="brand__mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <span class="brand__name">C2A<span>-</span>Kernel<span>-</span>Bench</span>
        </div>
        <p class="mt-4" style="max-width:44ch; color:var(--ink-3)">${esc(l.footer_desc)}</p>
        <div class="quickstart">
          <div class="quickstart__head">
            <span>${esc(l.footer_qs)}</span>
            <button id="copy-quickstart">${esc(l.btn_copy)}</button>
          </div>
          <pre id="quickstart-code"><span class="q-dim"># ${state.lang === "zh" ? "克隆 115 个算子、测试集与 H100 SXM5 基线" : "Clone tasks, verifiers & H100 SXM5 baselines"}</span>
<span class="q-cmd">git clone</span> https://github.com/TinyTigerPan/C2A-Kernel-Bench.git
<span class="q-cmd">cd</span> C2A-Kernel-Bench

<span class="q-dim"># ${state.lang === "zh" ? "通过 Harbor 在昇腾 910B3 上验证 Oracle 参考实现" : "Verify an Ascend C Oracle on Ascend 910B3 via Harbor"}</span>
<span class="q-cmd">harbor run</span> -p tasks/l1-audio-log-mel-pcen -a oracle</pre>
        </div>
      </div>
      ${l.footer_cols.map(([h, items], ci) => `<div><h4>${esc(h)}</h4><ul class="${ci === 1 ? "num" : ""}">${items.map((it) => `<li>${esc(it)}</li>`).join("")}</ul></div>`).join("")}
    </div>
    <div class="colophon">
      <span>${esc(l.colophon)}</span>
      <span><a class="link" href="https://github.com/TinyTigerPan/C2A-Kernel-Bench" target="_blank" rel="noopener noreferrer">github.com/TinyTigerPan/C2A-Kernel-Bench</a></span>
    </div>
  `;
  document.getElementById("copy-quickstart")?.addEventListener("click", (e) => {
    copyText(document.getElementById("quickstart-code")?.textContent || "", e.currentTarget);
  });
}

function setLanguage(lang) {
  if (lang !== "en" && lang !== "zh") return;
  state.lang = lang;
  try { localStorage.setItem("c2a_lang", lang); } catch {}
  state.studioStaticCacheKey = "";
  applyStaticTranslations();
  renderMasthead();
  renderLeaderboardSection();
  renderMatrix(document.getElementById("matrix-scroll"), state.tasks, (tid) => openTaskDrawer(tid), (tid, mid) => openInStudio(tid, mid));
  renderAnalysisSection();
  renderTasksTable();
  if (state.drawerTaskId && state.detailCache.has(state.drawerTaskId)) {
    renderTaskDrawer(state.detailCache.get(state.drawerTaskId));
  }
  if (state.studioTaskId && state.detailCache.has(state.studioTaskId)) {
    renderStudio(state.detailCache.get(state.studioTaskId), state.trajCache.get(`${state.studioTaskId}__${state.studioFocusModel}`));
  }
  cacheSectionOffsets();
}

/* ---------- Leaderboard Aggregation ------------------------------------ */
function computeFilteredLeaderboard(levelFilter, domainFilter) {
  const isFull = levelFilter === "ALL" && domainFilter === "ALL";
  let pool = state.tasks;
  if (levelFilter !== "ALL") pool = pool.filter((t) => t.level === levelFilter);
  if (domainFilter !== "ALL") pool = pool.filter((t) => t.domain === domainFilter);

  const lbMetaMap = new Map(state.leaderboard.models.map((m) => [m.id, m]));
  const rows = MODEL_ORDER.map((mid) => {
    const base = lbMetaMap.get(mid);
    if (isFull) {
      const fb = base.failure_breakdown || {};
      return { ...base, total_in_scope: 115, wrong: (fb.edge || 0) + (fb.acnum || 0), compile: (fb.runtime || 0) + (fb.never || 0), cheat: fb.ac_rejected || 0 };
    }
    const passed = pool.filter((t) => t.models[mid].pass);
    const normVals = pool.map((t) => t.models[mid].norm_score || 0);
    const norm = mean(normVals) || 0;
    const spass = passed.length ? (normVals.reduce((a, b) => a + b, 0) / passed.length) : 0;
    const wins = pool.filter((t) => t.record_model === mid && t.models[mid].pass).length;
    const passSps = passed.map((t) => t.models[mid].speedup).filter((v) => v > 0);
    const haps = passed.map((t) => t.models[mid].hap_pct).filter((v) => v != null);
    const vsOr = passed.map((t) => t.models[mid].vs_oracle).filter((v) => v > 0);
    const h100s = passed.map((t) => t.models[mid].h100_over_ascend).filter((v) => v > 0);
    const costs = pool.map((t) => t.models[mid].cost_usd || 0);
    const walls = pool.map((t) => t.models[mid].wall_sec || 0);
    const outs = pool.map((t) => t.models[mid].output_tokens || 0);

    let wrong = 0, compile = 0, cheat = 0;
    pool.forEach((t) => {
      const mc = t.models[mid];
      if (mc.pass) return;
      const fc = mc.failure_category || "";
      if (fc === "wrong_output") wrong++;
      else if (fc.startsWith("anti_cheat")) cheat++;
      else compile++;
    });

    return {
      ...base,
      total_in_scope: pool.length, completed: pool.length, pass: passed.length,
      pass_rate: pool.length ? (passed.length / pool.length) * 100 : 0,
      norm_score: norm, norm_ci: null, spass, wins, wrong, compile, cheat,
      geomean_speedup: geomean(passSps) || 0, mean_hap_pct: mean(haps) || 0,
      geomean_vs_oracle: geomean(vsOr) || 0, beat_oracle_count: vsOr.filter((v) => v > 1.0).length,
      geomean_h100_ratio: geomean(h100s) || 0, beat_h100_count: h100s.filter((v) => v >= 1.0).length,
      h100_parity_n: h100s.length, cost_per_task: mean(costs) || 0, cost_total: costs.reduce((a, b) => a + b, 0),
      avg_output_tokens: mean(outs) || 0, avg_wall_min: (mean(walls) || 0) / 60,
    };
  });

  const orSps = pool.map((t) => t.oracle_speedup).filter((v) => v > 0);
  const orHaps = pool.map((t) => t.oracle_hap_pct).filter((v) => v != null);
  const orH100 = pool.map((t) => t.oracle_h100_ratio).filter((v) => v > 0);
  const orNorms = pool.map((t) => (t.record_us && t.oracle_ascend_us ? Math.min(100, 100 * t.record_us / t.oracle_ascend_us) : 0));
  const oracle = isFull ? { ...state.leaderboard.oracle, total_in_scope: 115 } : {
    completed: pool.length, total_in_scope: pool.length, pass: pool.length, pass_rate: 100,
    norm_score: mean(orNorms) || 0, geomean_speedup: geomean(orSps) || 0, mean_hap_pct: mean(orHaps) || 0,
    geomean_h100_ratio: geomean(orH100) || 0, beat_h100_count: orH100.filter((v) => v >= 1.0).length, h100_parity_n: orH100.length,
  };

  const byLevel = {}, byDomain = {}, oracleByLevel = {}, oracleByDomain = {};
  LEVEL_INFO.forEach((lv) => { oracleByLevel[lv.id] = geomean(state.tasks.filter((t) => t.level === lv.id).map((t) => t.oracle_speedup)) || 0; });
  Object.keys(DOMAIN_CODES).forEach((dm) => { oracleByDomain[dm] = geomean(state.tasks.filter((t) => t.domain === dm).map((t) => t.oracle_speedup)) || 0; });
  MODEL_ORDER.forEach((mid) => { const bm = lbMetaMap.get(mid); byLevel[mid] = bm.by_level; byDomain[mid] = bm.by_domain; });
  return { isFull, pool, rows, oracle, byLevel, byDomain, oracleByLevel, oracleByDomain };
}

/* ---------- 01 · Render Masthead --------------------------------------- */
function renderMasthead() {
  const { meta } = state;
  const taskCnt = document.getElementById("nav-task-count");
  const trajCnt = document.getElementById("nav-traj-count");
  if (taskCnt) taskCnt.textContent = meta.total_tasks;
  if (trajCnt) trajCnt.textContent = meta.total_runs.toLocaleString();
}

/* ---------- 02 · Render Leaderboard ------------------------------------ */
function renderLeaderboardSection() {
  const agg = computeFilteredLeaderboard(state.lbLevel, state.lbDomain);
  const l = L(), isZh = state.lang === "zh";

  const sorted = [...agg.rows].sort((a, b) => {
    const va = a[state.lbSortKey] ?? -Infinity, vb = b[state.lbSortKey] ?? -Infinity;
    return state.lbSortAsc ? va - vb : vb - va;
  });

  const onePos = (1.0 / 1.4) * 100;
  const modelRowsHtml = sorted.map((r, idx) => {
    const m = MODEL_META[r.id];
    const denom = Math.max(1, r.total_in_scope);
    const pPass = (r.pass / denom) * 100;
    const fb = r.failure_breakdown || {};
    const nWrong = agg.isFull ? (fb.edge || 0) : r.wrong;
    const nComp = agg.isFull ? ((fb.runtime || 0) + (fb.never || 0)) : r.compile;
    const nCheat = agg.isFull ? (fb.acnum || 0) : r.cheat;
    const pWrong = (nWrong / denom) * 100, pComp = (nComp / denom) * 100, pCheat = (nCheat / denom) * 100;
    const parityPos = Math.max(2, Math.min(98, (r.geomean_h100_ratio / 1.4) * 100));
    const ciStr = r.norm_ci ? `[${r.norm_ci[0].toFixed(1)}, ${r.norm_ci[1].toFixed(1)}]` : `n=${r.total_in_scope}`;
    const l5Sub = agg.isFull && r.l5_h100_ratio ? ` · L5 ${r.l5_h100_ratio.toFixed(2)}×` : "";

    return `<tr class="${m.cls} ${idx === 0 ? "is-leader" : ""}">
      <td class="rank">${idx + 1}</td>
      <td class="cell-model">
        <div class="model model--stack">
          <span class="swatch swatch--${m.shape}"></span>
          <div>
            <div class="model__name">${esc(m.name)}</div>
            <div class="model__org">${esc(r.provider)} · ${esc(r.harness)}</div>
          </div>
        </div>
      </td>
      <td class="r">
        <span class="metric metric--lg">${r.norm_score.toFixed(2)}</span>
        <span class="metric-sub">${ciStr} · s̄ ${r.spass.toFixed(1)}%</span>
      </td>
      <td>
        <div class="passbar">
          <div class="passbar__top">
            <span class="metric" style="color:var(--pass-ink)">${r.pass_rate.toFixed(1)}<span class="u">%</span></span>
            <span class="mono faint" style="font-size:11px">${r.pass} / ${r.total_in_scope}</span>
          </div>
          <div class="passbar__track">
            <span class="passbar__seg passbar__seg--pass" style="width:${pPass.toFixed(1)}%"></span>
            <span class="passbar__seg passbar__seg--wrong" style="width:${pWrong.toFixed(1)}%"></span>
            <span class="passbar__seg passbar__seg--compile" style="width:${pComp.toFixed(1)}%"></span>
            <span class="passbar__seg passbar__seg--cheat" style="width:${pCheat.toFixed(1)}%"></span>
          </div>
          <div class="passbar__legend">
            ${nWrong ? `<span><i style="background:var(--fail)"></i>${nWrong} ${esc(l.lb_edge)}</span>` : ""}
            ${nComp ? `<span><i style="background:var(--compile)"></i>${nComp} ${esc(l.lb_err)}</span>` : ""}
            ${nCheat ? `<span><i style="background-color:var(--cheat-bg);background-image:var(--hatch-cheat);box-shadow:inset 0 0 0 1px var(--cheat)"></i>${nCheat} ${esc(l.lb_ac)}</span>` : ""}
            ${(!nWrong && !nComp && !nCheat) ? `<span style="color:var(--pass-ink)">${esc(l.lb_clean)}</span>` : ""}
          </div>
        </div>
      </td>
      <td class="r">
        <span class="metric">${fmtX(r.geomean_speedup)}<span class="u">×</span></span>
        <span class="metric-sub">${fmtX(r.geomean_vs_oracle)}× Oracle</span>
      </td>
      <td class="r col-hap">
        <span class="metric">${r.mean_hap_pct ? r.mean_hap_pct.toFixed(1) : "—"}<span class="u">%</span></span>
        <span class="metric-sub">${r.beat_oracle_count}/${r.pass} &gt; Oracle</span>
      </td>
      <td class="col-parity">
        ${r.geomean_h100_ratio > 0 ? `
          <div class="parity">
            <div class="parity__track"><span class="parity__one" style="left:${onePos.toFixed(1)}%"></span><span class="parity__dot" style="left:${parityPos.toFixed(1)}%"></span></div>
            <div><span class="metric">${r.geomean_h100_ratio.toFixed(2)}<span class="u">×</span></span><span class="metric-sub">${r.beat_h100_count}/${r.h100_parity_n}${l5Sub}</span></div>
          </div>` : `<span class="faint mono">—</span>`}
      </td>
      <td class="r col-tokens">
        <span class="metric">${fmtCost(r.cost_total)}</span>
        <span class="metric-sub">${r.cache_hit_pct?.toFixed(0) ?? "—"}% ${isZh ? "缓存" : "hit"}</span>
      </td>
    </tr>`;
  }).join("");

  const or = agg.oracle, orParityPos = Math.max(2, Math.min(98, (or.geomean_h100_ratio / 1.4) * 100));
  const refRowsHtml = `
    <tr class="ref-sep"><td colspan="8"></td></tr>
    <tr class="is-ref c-oracle">
      <td class="rank rank--ref">REF</td>
      <td class="cell-model"><div class="model model--ref"><span class="swatch swatch--ring"></span><span class="model__name">Ascend C Oracle</span><span class="tag tag--ref">${esc(l.lb_oracle_ref)}</span></div></td>
      <td class="r"><span class="metric">${or.norm_score.toFixed(2)}</span><span class="metric-sub">${esc(l.lb_oracle_sub)}</span></td>
      <td><span class="metric" style="color:var(--pass-ink)">100.0<span class="u">%</span></span> <span class="mono faint" style="font-size:11px;margin-left:6px">${or.pass}/${or.total_in_scope}</span></td>
      <td class="r"><span class="metric">${fmtX(or.geomean_speedup)}<span class="u">×</span></span><span class="metric-sub">Ascend C ref</span></td>
      <td class="r col-hap"><span class="metric">${or.mean_hap_pct.toFixed(1)}<span class="u">%</span></span></td>
      <td class="col-parity"><div class="parity"><div class="parity__track"><span class="parity__one" style="left:${onePos.toFixed(1)}%"></span><span class="parity__dot" style="left:${orParityPos.toFixed(1)}%"></span></div><span class="metric">${or.geomean_h100_ratio.toFixed(3)}<span class="u">×</span></span></div></td>
      <td class="r col-tokens faint mono">—</td>
    </tr>
    <tr class="is-ref c-h100">
      <td class="rank rank--ref">HW</td>
      <td class="cell-model"><div class="model model--ref"><span class="swatch swatch--cross"></span><span class="model__name">NVIDIA H100 SXM5</span><span class="tag tag--ref">1× &amp; 4× NVLink</span></div></td>
      <td class="r faint mono">—</td>
      <td class="faint mono" style="font-size:11.5px">${esc(l.lb_h100_sub)}</td>
      <td class="r faint mono">—</td><td class="r col-hap faint mono">—</td>
      <td class="col-parity"><div class="parity"><div class="parity__track"><span class="parity__one" style="left:${onePos.toFixed(1)}%"></span><span class="parity__dot" style="left:${onePos.toFixed(1)}%"></span></div><span class="metric">1.00<span class="u">×</span></span></div></td>
      <td class="r col-tokens faint mono">—</td>
    </tr>
  `;

  document.getElementById("lb-body").innerHTML = modelRowsHtml + refRowsHtml;
  document.querySelectorAll("#lb-table th.th-sort").forEach((th) => {
    th.classList.toggle("is-sorted", th.dataset.sort === state.lbSortKey);
    th.classList.toggle("is-asc", th.dataset.sort === state.lbSortKey && state.lbSortAsc);
  });

  const scopeLabel = agg.isFull
    ? (isZh ? "全量基准（115 算子 · 10 模型 · 1,150 次运行）" : "Full benchmark (115 operators · 10 models · 1,150 runs)")
    : (isZh ? `当前切片：${state.lbLevel !== "ALL" ? state.lbLevel : "L1–L5"} · ${state.lbDomain !== "ALL" ? domLabel(state.lbDomain) : "全领域"}（${agg.pool.length} 题）` : `Filtered slice: ${state.lbLevel !== "ALL" ? state.lbLevel : "L1–L5"} · ${state.lbDomain !== "ALL" ? state.lbDomain : "All domains"} (n=${agg.pool.length})`);
  document.getElementById("lb-caption").innerHTML = isZh
    ? `<span><b>${esc(scopeLabel)}</b> · NormScore 综合通过率与相对最快核速度，s̄_pass 为通过题平均相对效率。</span>`
    : `<span><b>${esc(scopeLabel)}</b> · NormScore = 100 · mean(T_min / T_m) (fail = 0); s̄_pass = mean relative speed on passing tasks.</span>`;

  document.getElementById("legend-models").innerHTML = [
    ...MODEL_ORDER.map((mid) => { const m = MODEL_META[mid]; return `<span class="legend__item ${m.cls}"><span class="swatch swatch--${m.shape}"></span>${m.name}</span>`; }),
    `<span class="legend__item"><i class="legend__line legend__line--dash"></i>Ascend C Oracle</span>`,
  ].join("");

  renderLevelMultiples(document.getElementById("level-multiples"), agg.byLevel, agg.oracleByLevel, state.tierMetric);
  renderDomainChart(document.getElementById("domain-chart"), agg.byDomain, agg.oracleByDomain);
  renderFrontierChart(document.getElementById("frontier-chart"), agg.rows, "cost");
}

/* ---------- 03 · Analysis Section -------------------------------------- */
function renderAnalysisSection() {
  const lbModels = state.leaderboard.models;
  renderAnytimeChart(document.getElementById("anytime-chart"), lbModels, state.anytimeVariant);
  document.getElementById("evo-tbody").innerHTML = lbModels.map((lm) => {
    const m = MODEL_META[lm.id], ev = lm.evo || {};
    return `<tr class="${m.cls}">
      <td><span class="model"><span class="swatch swatch--${m.shape}"></span><span class="model__name" style="font-size:12.5px">${esc(m.name)}</span></span></td>
      <td class="r num">${ev.first_pass_pct != null ? `${ev.first_pass_pct.toFixed(1)}%` : "—"}</td>
      <td class="r num">${ev.evals?.toFixed(1) ?? "—"}</td>
      <td class="r num">${ev.new_bests?.toFixed(1) ?? "—"}</td>
      <td class="r metric">${ev.anytime_gain ? `${ev.anytime_gain.toFixed(2)}<span class="u">×</span>` : "—"}</td>
    </tr>`;
  }).join("");
  renderMicroarchChart(document.getElementById("microarch-chart"), lbModels);
  renderFailureChart(document.getElementById("failure-chart"), lbModels);
  renderH2HComparator();
}

function populateH2HSelectors() {
  const selA = document.getElementById("h2h-model-a"), selB = document.getElementById("h2h-model-b");
  const opts = MODEL_ORDER.map((mid, i) => `<option value="${mid}">#${i + 1} ${esc(MODEL_META[mid].name)}</option>`).join("");
  selA.innerHTML = opts; selB.innerHTML = opts;
  selA.value = state.h2hModelA; selB.value = state.h2hModelB;
}

function renderH2HComparator() {
  const midA = state.h2hModelA, midB = state.h2hModelB, body = document.getElementById("h2h-body"), l = L();
  if (midA === midB) { body.innerHTML = `<div class="empty-state">${esc(l.h2h_same)}</div>`; return; }
  const mA = MODEL_META[midA], mB = MODEL_META[midB], pair = state.leaderboard.paired[midA][midB];

  const mutual = []; let onlyA = 0, onlyB = 0;
  const tierRec = {}; LEVEL_INFO.forEach((lv) => { tierRec[lv.id] = { a: 0, b: 0, t: 0 }; });
  state.tasks.forEach((t) => {
    const xa = t.models[midA], xb = t.models[midB];
    if (xa.pass && !xb.pass) onlyA++;
    else if (!xa.pass && xb.pass) onlyB++;
    else if (xa.pass && xb.pass && xa.ascend_us && xb.ascend_us) {
      const ratio = xb.ascend_us / xa.ascend_us;
      mutual.push({ t, xa, xb, ratio });
      if (ratio > 1.02) tierRec[t.level].a++;
      else if (ratio < 1.0 / 1.02) tierRec[t.level].b++;
      else tierRec[t.level].t++;
    }
  });

  const topAWins = [...mutual].filter((x) => x.ratio > 1.02).sort((a, b) => b.ratio - a.ratio).slice(0, 5);
  const topBWins = [...mutual].filter((x) => x.ratio < 1.0 / 1.02).sort((a, b) => a.ratio - b.ratio).slice(0, 5);
  const tot = Math.max(1, pair.both_pass);
  const wA = (pair.a_wins / tot) * 100, wT = (pair.ties / tot) * 100, wB = (pair.b_wins / tot) * 100;
  const tierLine = LEVEL_INFO.map((lv) => `${lv.id}: ${tierRec[lv.id].a}–${tierRec[lv.id].b}`).join(" · ");

  const renderWinList = (arr, isA) => {
    if (!arr.length) return `<div class="empty-state" style="padding:18px">${esc(l.h2h_no_wins)}</div>`;
    return `<div class="h2h-list">${arr.map((x) => {
      const factor = isA ? x.ratio : (1.0 / x.ratio);
      return `<div class="h2h-item" data-h2h-tid="${x.t.id}" data-h2h-focus="${isA ? midA : midB}">
        <span class="lvl lvl--${x.t.level.replace("L", "")}">${x.t.level}</span>
        <div style="min-width:0"><div class="h2h-item__id">${esc(x.t.id)}</div><div class="h2h-item__sub">${esc(mA.short)} ${fmtUs(x.xa.ascend_us)} vs ${esc(mB.short)} ${fmtUs(x.xb.ascend_us)}</div></div>
        <div class="h2h-item__ratio" style="color:${isA ? mA.color : mB.color}">${fmtX(factor)}× ${esc(l.h2h_faster)}</div>
      </div>`;
    }).join("")}</div>`;
  };

  body.innerHTML = `
    <div class="h2h-summary">
      <div><div class="h2h-stat__lbl">${esc(l.h2h_mutual)}</div><div class="h2h-stat__val">${pair.both_pass}<span class="u">/115</span></div><div class="h2h-stat__sub">${esc(l.h2h_excl)}: ${esc(mA.short)} +${onlyA} · ${esc(mB.short)} +${onlyB}</div></div>
      <div><div class="h2h-stat__lbl">${esc(l.h2h_wlt)}</div><div class="h2h-stat__val"><span style="color:${mA.color}">${pair.a_wins}</span>–<span style="color:${mB.color}">${pair.b_wins}</span><span class="u">–${pair.ties}</span></div><div class="h2h-stat__sub">${tierLine}</div></div>
      <div><div class="h2h-stat__lbl">${esc(l.h2h_ratio)}</div><div class="h2h-stat__val">${pair.geomean_ratio ? `${pair.geomean_ratio.toFixed(2)}<span class="u">×</span>` : "—"}</div><div class="h2h-stat__sub">${pair.geomean_ratio >= 1 ? `${esc(mA.short)} ${esc(l.h2h_faster_over)} ${esc(mB.short)}` : `${esc(mB.short)} ${esc(l.h2h_faster_over)} ${esc(mA.short)}`}</div></div>
      <div><div class="h2h-stat__lbl">${esc(l.h2h_share)}</div><div class="h2h-stat__val">${wA.toFixed(0)}<span class="u">%</span> <span class="faint" style="font-size:16px">/ ${wB.toFixed(0)}%</span></div><div class="h2h-stat__sub">${esc(mA.short)} vs ${esc(mB.short)}</div></div>
    </div>
    <div class="h2h-wlt" style="--ca:${mA.color};--cb:${mB.color}">
      <span class="h2h-wlt__a" style="width:${wA.toFixed(1)}%"></span>
      <span class="h2h-wlt__t" style="width:${wT.toFixed(1)}%"></span>
      <span class="h2h-wlt__b" style="width:${wB.toFixed(1)}%"></span>
    </div>
    <div class="h2h-grid">
      <div><div class="eyebrow" style="margin-bottom:8px;color:${mA.color}">${esc(mA.name)} · ${esc(l.h2h_top_margins)}</div>${renderWinList(topAWins, true)}</div>
      <div><div class="eyebrow" style="margin-bottom:8px;color:${mB.color}">${esc(mB.name)} · ${esc(l.h2h_top_margins)}</div>${renderWinList(topBWins, false)}</div>
    </div>
  `;

  body.querySelectorAll("[data-h2h-tid]").forEach((el) => {
    el.addEventListener("click", () => openInStudio(el.dataset.h2hTid, el.dataset.h2hFocus, [midA, midB]));
  });
}

/* ---------- 04 · Tasks Explorer ---------------------------------------- */
function getFilteredTasks() {
  const q = state.filterSearch.trim().toLowerCase(), top4 = MODEL_ORDER.slice(0, 4);
  let list = state.tasks.filter((t) => {
    if (state.filterLvl !== "ALL" && t.level !== state.filterLvl) return false;
    if (state.filterDom !== "ALL" && t.domain !== state.filterDom) return false;
    if (state.filterWorld !== "ALL" && String(t.world_size) !== state.filterWorld) return false;
    if (q) {
      const hay = `${t.id} ${t.source_repo} ${t.summary_en || ""} ${t.summary_zh || ""} ${t.domain}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (state.filterStatus === "ALL_PASS" && MODEL_ORDER.some((m) => !t.models[m]?.pass)) return false;
    if (state.filterStatus === "TOP4_PASS" && top4.some((m) => !t.models[m]?.pass)) return false;
    if (state.filterStatus === "ANY_FAIL" && !MODEL_ORDER.some((m) => !t.models[m]?.pass)) return false;
    if (state.filterStatus === "BEAT_H100" && !MODEL_ORDER.some((m) => t.models[m]?.pass && t.models[m]?.h100_over_ascend >= 1.0)) return false;
    return true;
  });
  const passCnt = (t) => MODEL_ORDER.reduce((acc, m) => acc + (t.models[m]?.pass ? 1 : 0), 0);
  const sorters = {
    index: (a, b) => a.index - b.index,
    best_agent: (a, b) => (b.best_agent_speedup || 0) - (a.best_agent_speedup || 0),
    oracle: (a, b) => (b.oracle_speedup || 0) - (a.oracle_speedup || 0),
    h100: (a, b) => (b.h100_us || 0) - (a.h100_us || 0),
    pass_cnt: (a, b) => passCnt(a) - passCnt(b) || a.index - b.index,
  };
  list.sort(sorters[state.taskSort] || sorters.index);
  return list;
}

function renderTasksTable() {
  const rows = getFilteredTasks(), l = L();
  document.getElementById("result-count").textContent = l.showing_of(rows.length, state.tasks.length);
  const tbody = document.getElementById("tasks-body");
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="11"><div class="empty-state">${l.no_tasks}</div></td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map((t) => {
    const lvNum = t.level.replace("L", ""), domCode = DOMAIN_CODES[t.domain]?.code || "OTH";
    const sum = taskSummary(t);
    const dots = MODEL_ORDER.map((mid) => {
      const m = MODEL_META[mid], mc = t.models[mid], cls = cellStatusClass(mc);
      const tip = mc.pass
        ? `<b>${m.name}</b><br>PASS · NormScore <b>${(mc.norm_score ?? 0).toFixed(1)}</b> · ${fmtX(mc.speedup)}× (HAP ${mc.hap_pct ?? "—"}%)`
        : `<b>${m.name}</b><br>FAIL (${esc(mc.failure_category)})`;
      return `<span class="mdot ${cls}" data-tip="${esc(tip)}"></span>`;
    }).join("");

    const bars = MODEL_ORDER.map((mid) => {
      const m = MODEL_META[mid], mc = t.models[mid];
      if (!mc.pass) return `<i class="${m.cls} is-fail"></i>`;
      const h = Math.max(3, Math.min(22, Math.round(14 + Math.log10(Math.max(0.05, mc.vs_oracle || 1)) * 7)));
      return `<i class="${m.cls}" style="height:${h}px"></i>`;
    }).join("");

    const bestMeta = t.best_agent_id ? MODEL_META[t.best_agent_id] : null;
    return `<tr data-tid="${t.id}" class="${state.drawerTaskId === t.id ? "is-selected" : ""}">
      <td class="task-cell">
        <div class="row gap-sm" style="gap:4px">
          <span class="task-id">${esc(t.id)}</span>
          <span class="traj-pill" data-open-traj="${t.id}">TRAJ →</span>
        </div>
        <div class="task-title">${esc(humanTitle(t.id))}</div>
        <div class="task-zh ${state.lang === "zh" ? "zh" : ""}" title="${esc(sum)}">${esc(sum)}</div>
      </td>
      <td><span class="lvl lvl--${lvNum}">${t.level}</span></td>
      <td class="col-hide-sm"><span class="dom">${domCode}</span></td>
      <td class="col-hide-sm"><span class="repo">${esc(t.source_repo)}</span></td>
      <td><span class="world ${t.world_size > 1 ? "world--4" : ""}">${t.world_size}×</span></td>
      <td class="r num col-hide-sm muted">${t.budget_min}m</td>
      <td class="r metric">${fmtX(t.oracle_speedup)}<span class="u">×</span></td>
      <td class="r num col-hide-sm muted">${t.h100_us ? fmtUs(t.h100_us) : "—"}</td>
      <td><div class="mdots">${dots}</div></td>
      <td class="r">${bestMeta ? `<span class="row ${bestMeta.cls}" style="justify-content:flex-end;gap:6px" title="${esc(bestMeta.name)}"><span class="swatch swatch--${bestMeta.shape}"></span><span class="metric">${fmtX(t.best_agent_speedup)}<span class="u">×</span></span></span>` : `<span class="faint mono">—</span>`}</td>
      <td class="col-hide-sm"><div class="sparkbar">${bars}</div></td>
    </tr>`;
  }).join("");

  tbody.querySelectorAll("[data-tip]").forEach((el) => {
    el.addEventListener("mouseenter", (e) => showTooltip(e, el.dataset.tip));
    el.addEventListener("mousemove", moveTooltip);
    el.addEventListener("mouseleave", hideTooltip);
  });
}

function exportFilteredCSV() {
  const rows = getFilteredTasks();
  const cols = [
    "index", "id", "level", "domain", "world_size", "budget_min", "source_repo",
    "oracle_speedup", "oracle_hap_pct", "h100_sxm5_us", "record_model", "record_us",
    ...MODEL_ORDER.flatMap((mid) => { const k = MODEL_META[mid].key; return [`${k}_pass`, `${k}_norm`, `${k}_speedup`, `${k}_h100_sxm5`]; }),
    "summary_en", "summary_zh",
  ];
  const csvEsc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [cols.join(",")];
  rows.forEach((t) => {
    lines.push([
      t.index, t.id, t.level, t.domain, t.world_size, t.budget_min, t.source_repo,
      t.oracle_speedup, t.oracle_hap_pct, t.h100_us, t.record_model, t.record_us,
      ...MODEL_ORDER.flatMap((mid) => { const mc = t.models[mid] || {}; return [mc.pass ? 1 : 0, mc.norm_score ?? 0, mc.speedup ?? "", mc.h100_over_ascend ?? ""]; }),
      t.summary_en || "", t.summary_zh || "",
    ].map(csvEsc).join(","));
  });
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `c2a_kernel_bench_tasks_${rows.length}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ---------- Slide-Over Task Inspector Drawer --------------------------- */
async function openTaskDrawer(tid) {
  state.drawerTaskId = tid;
  const drawer = document.getElementById("task-drawer"), scrim = document.getElementById("drawer-scrim");
  drawer.classList.add("is-open"); drawer.setAttribute("aria-hidden", "false"); scrim.classList.add("is-open");
  renderTasksTable();
  document.getElementById("drawer-title").textContent = humanTitle(tid);
  document.getElementById("insp-overview").innerHTML = `<div class="empty-state">${state.lang === "zh" ? "正在加载算子遥测与源码…" : "Loading operator telemetry & source…"}</div>`;
  const detail = await loadTaskDetail(tid);
  if (state.drawerTaskId !== tid) return;
  renderTaskDrawer(detail);
}

function closeTaskDrawer() {
  state.drawerTaskId = null;
  document.getElementById("task-drawer").classList.remove("is-open");
  document.getElementById("task-drawer").setAttribute("aria-hidden", "true");
  document.getElementById("drawer-scrim").classList.remove("is-open");
  renderTasksTable();
}

function renderTaskDrawer(detail) {
  const lvNum = detail.level.replace("L", ""), domCode = DOMAIN_CODES[detail.domain]?.code || "OTH";
  const isZh = state.lang === "zh", l = L();
  const auditAction = detail.astra63_action === "revised_and_reverified" ? (isZh ? "已修订重验" : "revised & verified") : (isZh ? "反作弊加固" : "anti-cheat hardened");

  document.getElementById("drawer-crumbs").innerHTML = `
    <span class="task-id">${esc(detail.id)}</span>
    <span class="lvl lvl--${lvNum}">${detail.level}</span>
    <span class="dom">${domCode}</span>
    <span class="world ${detail.world_size > 1 ? "world--4" : ""}">${detail.world_size}× NPU</span>
    <span class="badge badge--soft num">${detail.budget_min} min</span>
    <span class="repo">${esc(detail.source_repo)}</span>
    <span class="audit"><svg viewBox="0 0 12 12"><path d="M2.5 6.2l2.3 2.3 4.7-5"/></svg>${isZh ? "已审计" : "Audited"} · ${auditAction}</span>
    <div class="drawer__actions">
      <button class="btn btn--sm btn--ink" id="drawer-replay-btn">${esc(l.btn_replay)} <span class="arrow">→</span></button>
      <button class="icon-btn" id="drawer-close-btn" aria-label="Close"><svg viewBox="0 0 14 14"><path d="M3 3l8 8M11 3l-8 8"/></svg></button>
    </div>
  `;
  document.getElementById("drawer-close-btn").addEventListener("click", closeTaskDrawer);
  document.getElementById("drawer-replay-btn").addEventListener("click", () => { closeTaskDrawer(); openInStudio(detail.id); });

  const sum = taskSummary(detail);
  document.getElementById("drawer-title").textContent = humanTitle(detail.id);
  document.getElementById("drawer-title-sub").textContent = sum;

  const anyCases = MODEL_ORDER.map((m) => detail.model_runs?.[m]?.per_case || []).find((a) => a.length > 0) || [];
  const shapeCount = anyCases.length || Object.keys(detail.h100_baseline?.cases || {}).length;
  document.getElementById("drawer-shapes-count").textContent = shapeCount ? `${shapeCount} ${isZh ? "组" : "shapes"}` : "";

  const availCodeSources = [...MODEL_ORDER.filter((mid) => detail.model_runs?.[mid]?.kernel_code), "oracle"];
  if (!availCodeSources.includes(state.drawerCodeSource)) {
    state.drawerCodeSource = detail.best_agent_id && availCodeSources.includes(detail.best_agent_id) ? detail.best_agent_id : availCodeSources[0];
  }

  const modelMiniRows = MODEL_ORDER.map((mid) => {
    const m = MODEL_META[mid], mc = detail.models[mid];
    let resCells = mc.pass
      ? `<td class="r metric">${(mc.norm_score ?? 0).toFixed(1)}${detail.record_model === mid ? ` <span style="color:var(--c)">★</span>` : ""}</td>
         <td class="r metric">${fmtX(mc.speedup)}<span class="u">×</span></td>
         <td class="r num">${mc.hap_pct != null ? mc.hap_pct.toFixed(1) + "%" : "—"}</td>
         <td class="r num">${mc.h100_over_ascend ? fmtX(mc.h100_over_ascend) + "×" : "—"}</td>`
      : `<td colspan="4" class="r"><span class="tag tag--fail">${esc(mc.failure_category || "fail")}</span>${mc.fail_detail ? `<span class="fail-note" title="${esc(mc.fail_detail)}">${esc(mc.fail_detail)}</span>` : ""}</td>`;
    return `<tr class="${m.cls}">
      <td><span class="model"><span class="swatch swatch--${m.shape}"></span><span class="model__name" style="font-size:11.5px">${esc(m.short)}</span></span><button class="btn btn--sm btn--ghost" data-jump-model="${mid}" style="height:20px;padding:0 5px;font-size:10.5px">${isZh ? "轨迹 →" : "Trace →"}</button></td>
      ${resCells}
    </tr>`;
  }).join("");

  const h100HwName = detail.world_size > 1 ? "4× H100 SXM5" : "H100 SXM5";
  const h100Link = detail.world_size > 1 ? "NVLink NCCL" : (isZh ? "单卡 GPU" : "Single GPU");

  document.getElementById("insp-overview").innerHTML = `
    <div class="grid">
      <div class="span-5 stack" style="gap: var(--sp-5)">
        <p class="${isZh ? "prose-zh zh" : "prose"}">${esc(sum)}</p>
        <dl class="spec">
          <dt>${isZh ? "算子 ID" : "Task ID"}</dt><dd class="mono">${esc(detail.id)}</dd>
          <dt>${isZh ? "所属领域" : "Domain"}</dt><dd>${esc(domLabel(detail.domain))}</dd>
          <dt>${isZh ? "上游源码" : "Source File"}</dt><dd class="mono" style="word-break:break-all">${esc(detail.source_repo)} / ${esc(detail.source_file || detail.cuda_file || "—")}</dd>
          <dt>${isZh ? "层级与预算" : "Tier & Budget"}</dt><dd class="mono">${detail.level} · ${detail.budget_min} min · ${detail.world_size}× 910B3</dd>
          <dt>${isZh ? "最快智能体" : "Fastest Agent"}</dt><dd class="mono">${detail.record_model ? `${esc(MODEL_META[detail.record_model].name)} (${fmtUs(detail.record_us)})` : "—"}</dd>
          <dt>Oracle</dt><dd class="mono">${fmtX(detail.oracle_speedup)}× eager · HAP ${detail.oracle_hap_pct ?? "—"}% · ${fmtUs(detail.oracle_ascend_us)}</dd>
          <dt>H100 SXM5</dt><dd class="mono">${detail.h100_us ? fmtUs(detail.h100_us) : "—"} (${h100Link})</dd>
        </dl>
        <div class="hw">
          <div class="hw__col"><div class="hw__name"><span class="swatch swatch--square" style="background:var(--ink)"></span>Ascend 910B3</div><div class="hw__rows"><span>${isZh ? "规模" : "World"}</span><span>${detail.world_size}× NPU</span><span>HBM</span><span>64 GB</span><span>${isZh ? "互联" : "Link"}</span><span>${detail.world_size > 1 ? "HCCS Mesh" : (isZh ? "单卡" : "1× Card")}</span><span>${isZh ? "软件栈" : "Stack"}</span><span>CANN 8.2</span></div></div>
          <div class="hw__col"><div class="hw__name c-h100"><span class="swatch swatch--cross"></span>${h100HwName}</div><div class="hw__rows"><span>${isZh ? "架构" : "Arch"}</span><span>SM90</span><span>HBM</span><span>80 GB</span><span>${isZh ? "互联" : "Link"}</span><span>${h100Link}</span><span>${isZh ? "基线" : "Ref"}</span><span>${detail.h100_us ? fmtUs(detail.h100_us) : "—"}</span></div></div>
        </div>
      </div>
      <div class="span-7 stack" style="gap: var(--sp-4)">
        <table class="table" style="font-size:12px">
          <thead><tr><th style="position:static">${esc(l.th_model)}</th><th style="position:static" class="r">Norm</th><th style="position:static" class="r">${isZh ? "加速比" : "Speedup"}</th><th style="position:static" class="r">HAP</th><th style="position:static" class="r">vs H100</th></tr></thead>
          <tbody>
            ${modelMiniRows}
            <tr class="is-ref c-oracle">
              <td><span class="model model--ref"><span class="swatch swatch--ring"></span><span class="model__name" style="font-size:13px">Oracle</span></span></td>
              <td class="r num">${detail.record_us && detail.oracle_ascend_us ? Math.min(100, 100 * detail.record_us / detail.oracle_ascend_us).toFixed(1) : "—"}</td>
              <td class="r metric">${fmtX(detail.oracle_speedup)}<span class="u">×</span></td>
              <td class="r num">${detail.oracle_hap_pct ?? "—"}%</td>
              <td class="r num">${detail.oracle_h100_ratio ? fmtX(detail.oracle_h100_ratio) + "×" : "—"}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.querySelectorAll("#insp-overview [data-jump-model]").forEach((btn) => {
    btn.addEventListener("click", () => { closeTaskDrawer(); openInStudio(detail.id, btn.dataset.jumpModel); });
  });
  renderDrawerLatencyTab(detail);
  renderDrawerCodeTab(detail, availCodeSources);
  document.getElementById("insp-instr").innerHTML = `<div class="md-doc">${renderMarkdown(detail.instruction_md)}</div>`;
}

function renderDrawerLatencyTab(detail) {
  const container = document.getElementById("insp-latency"), isZh = state.lang === "zh";
  const h100Lbl = detail.world_size > 1 ? "4× H100 SXM5" : "H100 SXM5";
  const legendItems = [
    `<span class="legend__item"><i style="display:inline-block;width:2px;height:10px;background:var(--ink)"></i>Roofline</span>`,
    `<span class="legend__item"><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--ink-4)"></i>PyTorch Eager</span>`,
    `<span class="legend__item c-h100"><span class="swatch swatch--cross"></span>${h100Lbl}</span>`,
    ...MODEL_ORDER.filter((mid) => detail.model_runs?.[mid]?.per_case?.length).map((mid) => { const m = MODEL_META[mid]; return `<span class="legend__item ${m.cls}"><span class="swatch swatch--${m.shape}"></span>${m.short}</span>`; }),
  ].join("");

  const refMid = (detail.best_agent_id && detail.model_runs?.[detail.best_agent_id]?.per_case?.length) ? detail.best_agent_id : MODEL_ORDER.find((m) => detail.model_runs?.[m]?.per_case?.length);
  const cases = refMid ? detail.model_runs[refMid].per_case : [];

  const shapeTableHtml = cases.length ? `
    <div class="subhead mt-6"><span class="subhead__title">${isZh ? "逐 Shape 实测明细" : "Per-Shape Measurements"} (${esc(MODEL_META[refMid].name)})</span><span class="subhead__note">${isZh ? "单位：微秒 (µs)" : "Measured in microseconds (µs)"} · ${h100Lbl}</span></div>
    <table class="table" style="font-size:12px">
      <thead><tr><th style="position:static">Shape</th><th style="position:static" class="r">Roofline</th><th style="position:static" class="r">Ascend Op</th><th style="position:static" class="r">Eager</th><th style="position:static" class="r">${h100Lbl}</th><th style="position:static" class="r">${isZh ? "加速比" : "Speedup"}</th><th style="position:static" class="r">HAP</th><th style="position:static" class="r">vs H100</th></tr></thead>
      <tbody>${cases.map((c) => `<tr><td class="mono">${esc(c.name)}</td><td class="r num muted">${fmtUs(c.roofline_us)}</td><td class="r metric">${fmtUs(c.ascend_op_us)}</td><td class="r num muted">${fmtUs(c.ascend_eager_us)}</td><td class="r num" style="color:var(--m-h100)">${fmtUs(c.h100_cuda_us)}</td><td class="r metric">${fmtX(c.speedup_vs_eager)}<span class="u">×</span></td><td class="r num">${c.hap_pct != null ? c.hap_pct.toFixed(1) + "%" : "—"}</td><td class="r num">${c.h100_over_ascend != null ? fmtX(c.h100_over_ascend) + "×" : "—"}</td></tr>`).join("")}</tbody>
    </table>` : "";

  container.innerHTML = `
    <div class="row" style="justify-content:space-between; margin-bottom: var(--sp-4)">
      <div class="legend">${legendItems}</div>
      <div class="seg" id="drawer-lat-seg">
        <button class="seg__btn ${state.drawerLatencyMetric === "latency" ? "is-active" : ""}" data-m="latency">${isZh ? "延迟 µs" : "Latency µs"}</button>
        <button class="seg__btn ${state.drawerLatencyMetric === "speedup" ? "is-active" : ""}" data-m="speedup">${isZh ? "加速比 ×" : "Speedup ×"}</button>
        <button class="seg__btn ${state.drawerLatencyMetric === "hap" ? "is-active" : ""}" data-m="hap">HAP %</button>
      </div>
    </div>
    <svg class="chart" id="drawer-latency-svg" viewBox="0 0 800 280" role="img"></svg>
    <p class="chart-card__note">${isZh ? `Log₁₀ 延迟刻度：越靠左越快。水平线连接理论屋顶线下界（左）与 PyTorch NPU Eager（右），绿色叉号为标定的 ${h100Lbl} 耗时。` : `Log₁₀ latency scale: further left is faster. Horizontal rules connect the Ascend 910B3 theoretical roofline bracket (left) to PyTorch NPU eager (right); green crosses mark calibrated ${h100Lbl} latencies.`}</p>
    ${shapeTableHtml}
  `;
  renderLatencyChart(document.getElementById("drawer-latency-svg"), detail, state.drawerLatencyMetric);
  container.querySelectorAll("#drawer-lat-seg .seg__btn").forEach((btn) => {
    btn.addEventListener("click", () => { state.drawerLatencyMetric = btn.dataset.m; renderDrawerLatencyTab(detail); });
  });
}

function renderDrawerCodeTab(detail, availSources) {
  const src = state.drawerCodeSource, l = L();
  const ascendCode = src === "oracle" ? detail.oracle_code : (detail.model_runs?.[src]?.kernel_code || detail.oracle_code);
  const srcOpts = availSources.map((s) => `<option value="${s}" ${s === src ? "selected" : ""}>${esc(s === "oracle" ? `Ascend C Oracle (${fmtX(detail.oracle_speedup)}×)` : `${MODEL_META[s].name} (${detail.models[s]?.pass ? fmtX(detail.models[s].speedup) + "×" : "fail"})`)}</option>`).join("");
  const cudaLang = (detail.cuda_file || "").endsWith(".py") ? "python" : "cpp";
  const container = document.getElementById("insp-code");
  container.innerHTML = `
    <div class="code-split">
      <div class="code-pane">
        <div class="code-pane__head"><span class="code-pane__badge code-pane__badge--cuda">${cudaLang === "python" ? "TRITON" : "CUDA"}</span><span class="code-pane__file">${esc(detail.cuda_file || "reference.cu")}</span><span class="spacer"></span><button data-copy="cuda">${esc(l.btn_copy)}</button></div>
        <pre class="code">${renderCodeLines(detail.cuda_code, cudaLang, 500)}</pre>
      </div>
      <div class="code-pane">
        <div class="code-pane__head"><span class="code-pane__badge code-pane__badge--ascend">Ascend C</span><span class="code-pane__file">csrc/kernel.cpp</span><span class="spacer"></span><select id="drawer-code-select">${srcOpts}</select><button data-copy="ascend">${esc(l.btn_copy)}</button></div>
        <pre class="code">${renderCodeLines(ascendCode, "cpp", 500)}</pre>
      </div>
    </div>
  `;
  document.getElementById("drawer-code-select").addEventListener("change", (e) => { state.drawerCodeSource = e.target.value; renderDrawerCodeTab(detail, availSources); });
  container.querySelectorAll("[data-copy]").forEach((btn) => { btn.addEventListener("click", () => copyText(btn.dataset.copy === "cuda" ? detail.cuda_code : ascendCode, btn)); });
}

function copyText(text, btn) {
  if (!text) return;
  navigator.clipboard?.writeText(text).then(() => {
    const old = btn.textContent;
    btn.textContent = L().btn_copied;
    setTimeout(() => { btn.textContent = old; }, 1200);
  });
}

/* ---------- 05 · Trajectory Studio (Fast Incremental Updates) ---------- */
function renderTaskPickerList(query = "") {
  const q = query.trim().toLowerCase(), listEl = document.getElementById("picker-list"), isZh = state.lang === "zh";
  const byLvl = {}; LEVEL_INFO.forEach((lv) => { byLvl[lv.id] = []; });
  state.trajIndex.forEach((item) => {
    if (q && !`${item.task_id} ${item.level} ${item.source_repo} ${item.summary_en || ""} ${item.summary_zh || ""}`.toLowerCase().includes(q)) return;
    byLvl[item.level].push(item);
  });

  let html = "";
  LEVEL_INFO.forEach((lv) => {
    const arr = byLvl[lv.id];
    if (!arr.length) return;
    html += `<div class="picker-group">${lv.id} · ${esc(lvlName(lv))} (${arr.length})</div>`;
    html += arr.map((item) => {
      const passCnt = item.models.filter((x) => x.pass).length;
      const maxSp = Math.max(0, ...item.models.map((x) => x.speedup || 0));
      const sum = taskSummary(item);
      return `<button class="picker-opt ${state.studioTaskId === item.task_id ? "is-selected" : ""}" data-pick-tid="${item.task_id}">
        <span class="lvl lvl--${item.level.replace("L", "")}">${item.level}</span>
        <span><span class="picker-opt__id">${esc(item.task_id)}</span><span class="picker-opt__zh ${isZh ? "zh" : ""}">${esc(sum)}</span></span>
        <span class="picker-opt__meta"><span class="faint">${passCnt}/10</span><span class="num" style="min-width:48px;text-align:right">${maxSp > 0 ? fmtX(maxSp) + "×" : "—"}</span></span>
      </button>`;
    }).join("");
  });

  listEl.innerHTML = html || `<div class="empty-state">${isZh ? "无匹配算子。" : "No matching tasks found."}</div>`;
  listEl.querySelectorAll("[data-pick-tid]").forEach((btn) => {
    btn.addEventListener("click", () => { document.getElementById("picker-pop").classList.remove("is-open"); loadStudioTask(btn.dataset.pickTid); });
  });
}

async function openInStudio(tid, preferredModel = null, customVisible = null) {
  await loadStudioTask(tid, preferredModel, customVisible);
  document.getElementById("studio").scrollIntoView({ behavior: "smooth", block: "start" });
}

function pickTop4ModelsForTask(detail, focusMid) {
  const scored = MODEL_ORDER.map((mid) => ({
    mid, pass: !!detail.models[mid]?.pass, ns: detail.models[mid]?.norm_score || 0, rank: MODEL_ORDER.indexOf(mid),
  })).sort((a, b) => (b.pass - a.pass) || (b.ns - a.ns) || (a.rank - b.rank));
  const picked = focusMid ? [focusMid] : [];
  for (const s of scored) { if (picked.length >= 4) break; if (!picked.includes(s.mid)) picked.push(s.mid); }
  return picked;
}

async function loadStudioTask(tid, preferredModel = null, customVisible = null) {
  stopPlayback();
  state.studioTaskId = tid;
  state.studioScrubSec = null;
  state.studioSelectedStepIdx = null;
  state.studioFilter = "all";
  state.studioStaticCacheKey = "";
  document.querySelectorAll("#tl-filter .pill").forEach((p) => p.classList.toggle("is-active", p.dataset.f === "all"));

  const detail = await loadTaskDetail(tid);
  if (state.studioTaskId !== tid) return;

  const lvlEl = document.getElementById("picker-lvl");
  lvlEl.className = `lvl lvl--${detail.level.replace("L", "")}`;
  lvlEl.textContent = detail.level;
  document.getElementById("picker-id").textContent = detail.id;
  document.getElementById("picker-repo").textContent = detail.source_repo;
  document.getElementById("studio-budget").textContent = `${detail.budget_min}:00`;

  const available = MODEL_ORDER.filter((mid) => detail.model_runs?.[mid]);
  if (preferredModel && available.includes(preferredModel)) state.studioFocusModel = preferredModel;
  else state.studioFocusModel = (detail.record_model && available.includes(detail.record_model)) ? detail.record_model : (available.find((mid) => detail.models[mid]?.pass) || available[0]);

  state.studioVisibleModels = customVisible ? customVisible.filter((m) => available.includes(m)) : pickTop4ModelsForTask(detail, state.studioFocusModel);
  if (!state.studioVisibleModels.includes(state.studioFocusModel)) state.studioVisibleModels.unshift(state.studioFocusModel);

  const traj = await loadTrajectory(tid, state.studioFocusModel);
  if (state.studioTaskId !== tid) return;

  const steps = getTimelineSteps(detail, state.studioFocusModel, traj);
  const lastBest = [...steps].reverse().find((s) => s.bench?.is_new_best);
  state.studioSelectedStepIdx = lastBest ? lastBest.idx : (steps[0]?.idx ?? null);
  state.studioScrubSec = lastBest ? lastBest.elapsed_sec : (steps[0]?.elapsed_sec ?? null);

  renderStudio(detail, traj);
  scrollTimelineToSelected(false);
}

function getTimelineSteps(detail, mid, traj) {
  const run = detail.model_runs?.[mid];
  let steps = (traj && traj.steps?.length) ? traj.steps.map((s) => ({ ...s })) : (run?.opt_trace || []).map((ot, i) => ({
    idx: i, elapsed_sec: ot.t, kind: "dev_bench", tool: "dev_bench.py", opt_point_idx: i,
    title: ot.best && ot.sp != null ? `Breakthrough · ${fmtX(ot.sp)}×` : ot.ok ? `dev_bench.py PASS · ${fmtX(ot.sp)}×` : `dev_bench.py FAIL`,
    content: "python3 dev_bench.py", output: `Checkpoint #${i + 1}`, bench: { speedup: ot.sp, hap_pct: ot.hap, all_ok: ot.ok, is_new_best: ot.best, best_speedup: ot.best_sp },
  }));
  if (run) {
    const endSec = Math.max(run.wall_sec || 0, steps.length ? (steps[steps.length - 1].elapsed_sec || 0) : 0);
    const shapeCnt = run.per_case?.length || 0;
    const perCaseLines = (run.per_case || []).map((c) => `${c.name.padEnd(28)} ascend=${fmtUs(c.ascend_op_us).padStart(9)}  eager=${fmtUs(c.ascend_eager_us).padStart(9)}  speedup=${(fmtX(c.speedup_vs_eager) + "x").padStart(7)}  HAP=${(c.hap_pct != null ? c.hap_pct.toFixed(1) + "%" : "—").padStart(6)}  vsH100=${c.h100_over_ascend != null ? fmtX(c.h100_over_ascend) + "x" : "—"}`).join("\n");
    steps.push({
      idx: steps.length ? (steps[steps.length - 1].idx + 1) : 0, elapsed_sec: endSec, kind: "final_verify", tool: "verify.py", opt_point_idx: "final",
      title: run.pass ? `Final Verified (Full Suite) · ${fmtX(run.speedup)}× · NormScore ${(run.norm_score ?? 0).toFixed(1)}` : `Final Verify FAILED · ${run.failure_category || "fail"}`,
      content: "bash /tests/test.sh  # Held-out verify.py: all perf shapes + hidden edge cases + AST anti-cheat",
      output: run.pass ? `FINAL VERIFY PASS (${shapeCnt} perf shapes + hidden edge cases + AST anti-cheat)\nnorm_score=${run.norm_score} | geomean_speedup_vs_eager=${run.speedup}x | geomean_hap_pct=${run.hap_pct}% | vs_h100_sxm5=${run.h100_over_ascend ?? "—"}x | used_best_checkpoint=${run.used_best_ckpt}\n\n${perCaseLines}` : `FINAL VERIFY FAIL (${run.failure_category || "fail"})\n${run.fail_detail || ""}`,
      bench: { speedup: run.pass ? run.speedup : null, hap_pct: run.pass ? run.hap_pct : null, all_ok: !!run.pass, is_new_best: false, is_final: true, best_speedup: run.pass ? run.speedup : null, h100_over_ascend: run.h100_over_ascend, used_best_ckpt: run.used_best_ckpt, shape_count: shapeCnt },
    });
  }
  return steps;
}

/* Pre-build readout DOM ONCE, then patch textContent at 120fps with zero layout reflow! */
function buildCurveReadoutDOM(detail) {
  const el = document.getElementById("curve-readout"), l = L();
  const dispModels = state.studioVisibleModels.length <= 5
    ? state.studioVisibleModels
    : [state.studioFocusModel, ...state.studioVisibleModels.filter((m) => m !== state.studioFocusModel).slice(0, 4)];

  el.innerHTML = `
    <div class="readout" style="min-width:74px;padding-right:12px;border-right:1px solid var(--rule)">
      <div class="readout__label">${esc(l.time_lbl)}</div>
      <div class="readout__value" id="ro-time">00:00</div>
      <div class="readout__sub">${esc(l.of_lbl)} ${detail.budget_min}:00</div>
    </div>
    ${dispModels.map((mid) => {
      const m = MODEL_META[mid], run = detail.model_runs?.[mid], isFocus = mid === state.studioFocusModel;
      const finalSummary = run ? (run.pass ? `Final ◆ ${fmtX(run.speedup)}×` : `Final ✕ ${run.failure_category || "fail"}`) : "";
      return `<div class="readout ${m.cls}" data-ro-mid="${mid}" style="opacity:${isFocus ? 1 : 0.72}">
        <div class="readout__label"><span class="swatch swatch--${m.shape}" style="width:6px;height:6px"></span>${esc(m.short)} ${isFocus ? `· ${esc(l.active_lbl)}` : ""}</div>
        <div class="readout__value"><span class="ro-sp">—</span><span class="u ro-u"></span></div>
        <div class="readout__sub"><span class="ro-dev">dev 0/0</span> · <b style="color:${run?.pass ? "var(--ink)" : "var(--fail)"}">${finalSummary}</b></div>
      </div>`;
    }).join("")}
  `;

  state.studioReadoutRefs = {
    lastIntSec: -999,
    timeEl: document.getElementById("ro-time"),
    cards: dispModels.map((mid) => {
      const card = el.querySelector(`[data-ro-mid="${mid}"]`);
      return {
        mid,
        run: detail.model_runs?.[mid],
        trace: detail.model_runs?.[mid]?.opt_trace || [],
        spEl: card.querySelector(".ro-sp"),
        uEl: card.querySelector(".ro-u"),
        devEl: card.querySelector(".ro-dev"),
      };
    }),
  };
}

function updateCurveReadoutFast(tSec) {
  const refs = state.studioReadoutRefs;
  if (!refs) return;
  const focusRun = state.detailCache.get(state.studioTaskId)?.model_runs?.[state.studioFocusModel];
  const tDisp = tSec != null ? tSec : (focusRun?.wall_sec || 0);
  const intSec = Math.round(tDisp);
  if (intSec === refs.lastIntSec) return;
  refs.lastIntSec = intSec;

  if (refs.timeEl) refs.timeEl.textContent = fmtTime(tDisp);
  for (const c of refs.cards) {
    let bestSp = null, bestHap = null, checks = 0;
    for (let i = 0; i < c.trace.length; i++) {
      const p = c.trace[i];
      if (p.t <= tDisp + 0.5) {
        checks++;
        if (p.ok && p.sp > 0) {
          const cand = p.best_sp || p.sp;
          if (bestSp == null || cand > bestSp) { bestSp = cand; bestHap = p.hap; }
        }
      }
    }
    if (bestSp == null && tSec == null && c.run?.pass) { bestSp = c.run.speedup; bestHap = c.run.hap_pct; }
    if (bestSp != null) { c.spEl.textContent = fmtX(bestSp); c.uEl.textContent = "×"; }
    else { c.spEl.textContent = "—"; c.uEl.textContent = ""; }
    c.devEl.textContent = `dev ${bestHap != null ? `${bestHap.toFixed(0)}% · ` : ""}${checks}/${c.trace.length}`;
  }
}

/* Fast step selection without rebuilding SVG, timeline, or 1,100 lines of syntax-highlighted code! */
function selectStudioStepFast(stepIdx, allSteps, detail, run, smoothScroll = true) {
  if (stepIdx === state.studioSelectedStepIdx) return;
  state.studioSelectedStepIdx = stepIdx;
  const step = allSteps.find((s) => s.idx === stepIdx);
  if (!step) return;
  state.studioScrubSec = step.elapsed_sec;

  // Toggle .is-selected directly on DOM nodes (O(1))
  const tl = document.getElementById("timeline");
  tl.querySelector(".step.is-selected")?.classList.remove("is-selected");
  const nextLi = tl.querySelector(`.step[data-step-idx="${stepIdx}"]`);
  if (nextLi) nextLi.classList.add("is-selected");

  // Update playback counter
  const lis = tl.querySelectorAll(".step");
  let pos = 0;
  for (let i = 0; i < lis.length; i++) { if (parseInt(lis[i].dataset.stepIdx, 10) === stepIdx) { pos = i + 1; break; } }
  document.getElementById("pb-counter").textContent = lis.length ? `${pos || 1}/${lis.length}` : "0/0";

  updateScrubberTransform(step.elapsed_sec);
  updateCurveReadoutFast(step.elapsed_sec);
  renderStepDetailTab(step, detail, run, MODEL_META[state.studioFocusModel]);
  if (smoothScroll) scrollTimelineToSelected(true);
}

function renderStudio(detail, traj) {
  const isZh = state.lang === "zh";
  const togglesEl = document.getElementById("overlay-toggles");
  togglesEl.innerHTML = MODEL_ORDER.map((mid) => {
    const m = MODEL_META[mid], run = detail.model_runs?.[mid];
    const isOn = state.studioVisibleModels.includes(mid), isFocus = state.studioFocusModel === mid;
    return `<div class="mt ${m.cls} ${isOn ? "is-on" : ""} ${isFocus ? "is-focus" : ""}" data-mid="${mid}">
      <span class="mt__check" data-toggle-curve="${mid}"><span class="mt__box"></span></span>
      <span class="mt__label" data-focus-model="${mid}"><span>${esc(m.short)}</span><span class="mt__val num">${run?.pass ? `${fmtX(run.speedup)}×` : "fail"}</span><span class="mt__focus-dot"></span></span>
    </div>`;
  }).join("");

  togglesEl.querySelectorAll("[data-toggle-curve]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      const mid = el.dataset.toggleCurve;
      if (state.studioVisibleModels.includes(mid)) {
        if (state.studioVisibleModels.length === 1) return;
        state.studioVisibleModels = state.studioVisibleModels.filter((x) => x !== mid);
      } else state.studioVisibleModels.push(mid);
      renderStudio(detail, traj);
    });
  });

  togglesEl.querySelectorAll("[data-focus-model]").forEach((el) => {
    el.addEventListener("click", async () => {
      const mid = el.dataset.focusModel;
      stopPlayback();
      state.studioFocusModel = mid;
      if (!state.studioVisibleModels.includes(mid)) state.studioVisibleModels.push(mid);
      const nextTraj = await loadTrajectory(detail.id, mid);
      const steps = getTimelineSteps(detail, mid, nextTraj);
      const lastBest = [...steps].reverse().find((s) => s.bench?.is_new_best);
      state.studioSelectedStepIdx = lastBest ? lastBest.idx : (steps[0]?.idx ?? null);
      state.studioScrubSec = lastBest ? lastBest.elapsed_sec : (steps[0]?.elapsed_sec ?? null);
      renderStudio(detail, nextTraj);
      scrollTimelineToSelected(false);
    });
  });

  const oracleSp = detail.oracle_speedup;
  const h100Sp = (detail.oracle_h100_ratio && oracleSp) ? oracleSp / detail.oracle_h100_ratio : null;
  document.getElementById("curve-legend").innerHTML = `
    <span class="legend__item"><i class="legend__line legend__line--dash"></i>Oracle ${fmtX(oracleSp)}×</span>
    ${h100Sp ? `<span class="legend__item"><i class="legend__line legend__line--dot"></i>H100 SXM5 ${fmtX(h100Sp)}×</span>` : ""}
    <span class="legend__item"><svg width="12" height="12"><circle cx="6" cy="6" r="4" fill="var(--ink)" stroke="var(--surface)" stroke-width="1.5"/></svg>${isZh ? "开发最优突破" : "dev_bench breakthrough"}</span>
    <span class="legend__item"><svg width="12" height="12"><polygon points="6,1 11,6 6,11 1,6" fill="var(--ink)" stroke="var(--surface)" stroke-width="1.5"/></svg>${isZh ? "最终盲测得分" : "Final Verified"}</span>
    <span class="legend__item"><svg width="12" height="12"><circle cx="6" cy="6" r="4" fill="var(--surface)" stroke="var(--fail)" stroke-width="1.5"/></svg>${isZh ? "检查失败" : "Failed check"}</span>
  `;

  buildCurveReadoutDOM(detail);
  updateCurveReadoutFast(state.studioScrubSec);

  const allSteps = getTimelineSteps(detail, state.studioFocusModel, traj);
  const run = detail.model_runs?.[state.studioFocusModel];
  const selectedStep = allSteps.find((s) => s.idx === state.studioSelectedStepIdx);

  renderTrajectoryCurve({
    svg: document.getElementById("curve-chart"),
    taskDetail: detail,
    visibleModels: state.studioVisibleModels,
    focusModel: state.studioFocusModel,
    selectedOptIdx: selectedStep?.opt_point_idx ?? null,
    scrubSec: state.studioScrubSec,
    onSelectMarker: async (mid, optIdx) => {
      stopPlayback();
      let activeTraj = traj;
      if (mid !== state.studioFocusModel) {
        state.studioFocusModel = mid;
        activeTraj = await loadTrajectory(detail.id, mid);
        const steps = getTimelineSteps(detail, mid, activeTraj);
        const match = steps.find((s) => s.opt_point_idx === optIdx);
        if (match) { state.studioSelectedStepIdx = match.idx; state.studioScrubSec = match.elapsed_sec; }
        renderStudio(detail, activeTraj);
        scrollTimelineToSelected(true);
        return;
      }
      const match = allSteps.find((s) => s.opt_point_idx === optIdx);
      if (match) {
        if (state.studioFilter !== "all" && state.studioFilter !== "best") {
          state.studioFilter = "all";
          document.querySelectorAll("#tl-filter .pill").forEach((p) => p.classList.toggle("is-active", p.dataset.f === "all"));
          renderTimelineAndInspector(detail, traj, allSteps);
        }
        selectStudioStepFast(match.idx, allSteps, detail, run, true);
      }
    },
    onScrub: (tSec) => {
      state.studioScrubSec = tSec;
      updateCurveReadoutFast(tSec);
    },
    onDragSnap: (tSec, scrollIntoView) => {
      if (!allSteps.length) return;
      const closest = allSteps.reduce((best, s) => Math.abs(s.elapsed_sec - tSec) < Math.abs(best.elapsed_sec - tSec) ? s : best, allSteps[0]);
      selectStudioStepFast(closest.idx, allSteps, detail, run, scrollIntoView);
    },
  });

  renderTimelineAndInspector(detail, traj, allSteps);
}

function renderTimelineAndInspector(detail, traj, allSteps) {
  const focusMeta = MODEL_META[state.studioFocusModel], run = detail.model_runs?.[state.studioFocusModel], l = L(), isZh = state.lang === "zh";
  const harnessHint = (state.studioFocusModel === "gpt-6.3-astra" || state.studioFocusModel === "gpt-6.2-sol")
    ? (isZh ? " · Codex CLI（说明与工具调用）" : " · Codex CLI (commentary & tool calls)")
    : (state.studioFocusModel === "gemini-4-neon-xhigh" || state.studioFocusModel === "gemini-helium-xhigh")
      ? (isZh ? " · Antigravity CLI（推理与工具轨迹）" : " · Antigravity CLI (thinking & tool traces)")
      : (isZh ? " · Claude Code（完整明文推理）" : " · Claude Code (full plaintext reasoning)");
  document.getElementById("tl-header-label").innerHTML = `${isZh ? "时间轴" : "Timeline"} · <b class="${focusMeta.cls}" style="color:var(--c)">${esc(focusMeta.name)}</b> <span class="faint" style="text-transform:none;letter-spacing:0">(${allSteps.length} ${esc(l.steps_lbl)}${harnessHint})</span>`;

  const counts = {
    all: allSteps.length,
    best: allSteps.filter((s) => s.kind === "dev_bench" || s.kind === "final_verify").length,
    think: allSteps.filter((s) => s.kind === "reasoning" || s.kind === "commentary").length,
    cmd: allSteps.filter((s) => s.kind === "command" || s.kind === "build" || s.kind === "inspect").length,
    edit: allSteps.filter((s) => s.kind === "code_edit").length,
  };
  document.querySelectorAll("#tl-filter .pill").forEach((pill) => {
    const f = pill.dataset.f;
    if (l.tl_pills[f]) pill.innerHTML = `${esc(l.tl_pills[f])} <span class="num">${counts[f]}</span>`;
  });

  const filtered = allSteps.filter((s) => {
    if (state.studioFilter === "all") return true;
    if (state.studioFilter === "best") return s.kind === "dev_bench" || s.kind === "final_verify";
    if (state.studioFilter === "think") return s.kind === "reasoning" || s.kind === "commentary";
    if (state.studioFilter === "cmd") return s.kind === "command" || s.kind === "build" || s.kind === "inspect";
    if (state.studioFilter === "edit") return s.kind === "code_edit";
    return true;
  });

  const selPos = filtered.findIndex((s) => s.idx === state.studioSelectedStepIdx);
  document.getElementById("pb-counter").textContent = filtered.length ? `${selPos >= 0 ? selPos + 1 : 1}/${filtered.length}` : "0/0";

  let runningBest = 0; const deltaByIdx = new Map();
  allSteps.forEach((s) => {
    if (s.bench?.all_ok && s.bench.speedup > 0) {
      if (runningBest > 0) deltaByIdx.set(s.idx, s.bench.speedup - runningBest);
      if (s.bench.speedup > runningBest) runningBest = s.bench.speedup;
    }
  });

  const tlEl = document.getElementById("timeline");
  if (!filtered.length) {
    tlEl.innerHTML = `<li style="padding:24px"><div class="empty-state">${isZh ? "该分类下暂无步骤。" : `No steps in this category for ${esc(focusMeta.name)}.`}</div></li>`;
  } else {
    tlEl.innerHTML = filtered.map((s) => {
      const isSel = s.idx === state.studioSelectedStepIdx;
      let stepCls = "", kindLbl = s.kind.toUpperCase(), bodyHtml = "";
      if (s.kind === "reasoning") {
        stepCls = "step--think"; kindLbl = "THINK";
        bodyHtml = `<div class="step__body">${esc((s.content || "").slice(0, 220))}${s.content?.length > 220 ? "…" : ""}</div>`;
      } else if (s.kind === "commentary") {
        stepCls = "step--say"; kindLbl = "SAY";
        bodyHtml = `<div class="step__body">${esc((s.content || "").slice(0, 240))}${s.content?.length > 240 ? "…" : ""}</div>`;
      } else if (s.kind === "code_edit") {
        stepCls = "step--edit"; kindLbl = "EDIT";
        bodyHtml = `<div class="step__body"><span class="mono">${esc(s.title)}</span>${s.file ? `<span class="faint mono" style="margin-left:8px;font-size:11px">${esc(s.file)}</span>` : ""}</div>`;
      } else if (s.kind === "final_verify") {
        const b = s.bench || {};
        stepCls = `step--final ${b.all_ok ? "" : "step--fail"}`;
        kindLbl = b.all_ok ? "◆ FINAL VERIFIED · FULL SUITE" : "✕ FINAL VERIFY · FAIL";
        bodyHtml = !b.all_ok
          ? `<div class="diag">${esc(s.title)}${run?.fail_detail ? `\n${esc(run.fail_detail.slice(0, 120))}` : ""}</div>`
          : `<div class="scorecard" style="border:1px solid var(--ink)"><div class="scorecard__metric"><span>Verified</span><b>${fmtX(b.speedup)}<span class="u">×</span></b></div><div class="scorecard__metric"><span>HAP</span><b>${b.hap_pct != null ? b.hap_pct.toFixed(1) + "%" : "—"}</b></div><div class="scorecard__metric"><span>vs H100</span><b>${b.h100_over_ascend != null ? fmtX(b.h100_over_ascend) + "×" : "—"}</b></div><div style="text-align:right"><span class="tag tag--best" style="background:var(--ink)">${b.shape_count || "All"} shapes</span></div></div>`;
      } else if (s.kind === "dev_bench") {
        const b = s.bench || {}, isBest = !!b.is_new_best, isFail = b.all_ok === false;
        stepCls = `step--bench ${isBest ? "step--best" : ""} ${isFail ? "step--fail" : ""}`;
        kindLbl = isBest ? "DEV_BENCH · NEW BEST" : isFail ? "DEV_BENCH · FAIL" : "DEV_BENCH";
        const delta = deltaByIdx.get(s.idx);
        const deltaChip = delta != null && Math.abs(delta) >= 0.05 ? `<span class="delta ${delta < 0 ? "delta--neg" : ""}">${delta > 0 ? "+" : "−"}${fmtX(Math.abs(delta))}×</span>` : "";
        bodyHtml = isFail ? `<div class="diag">${esc(s.title)}</div>` : `<div class="scorecard"><div class="scorecard__metric"><span>Speedup</span><b>${fmtX(b.speedup)}<span class="u">×</span></b></div><div class="scorecard__metric"><span>HAP</span><b>${b.hap_pct != null ? b.hap_pct.toFixed(1) + "%" : "—"}</b></div><div>${deltaChip}</div><div style="text-align:right">${isBest ? `<span class="tag tag--best">New Best</span>` : `<span class="tag tag--pass">Pass</span>`}</div></div>`;
      } else {
        const hasErr = /error:|failed|traceback|exit code [1-9]/i.test(s.output || "");
        stepCls = hasErr && s.kind === "build" ? "step--error" : "step--cmd";
        kindLbl = s.kind === "build" ? (hasErr ? "BUILD ERR" : "BUILD") : s.kind === "inspect" ? "READ" : "CMD";
        const snippet = (s.content || "").split("\n")[0].slice(0, 110);
        bodyHtml = `<div class="step__body"><div style="margin-bottom:4px;font-weight:500">${esc(s.title)}</div>${snippet ? `<span class="cmdline">${esc(snippet)}</span>` : ""}</div>`;
      }
      return `<li class="step ${focusMeta.cls} ${stepCls} ${isSel ? "is-selected" : ""}" data-step-idx="${s.idx}">
        <span class="step__time">${fmtTime(s.elapsed_sec)}</span><span class="step__node"></span>
        <div class="step__card"><div class="step__kind"><span>${kindLbl}</span><span class="step__meta mono">#${s.idx + 1}${s.duration_sec ? ` · ${s.duration_sec}s` : ""}</span></div>${bodyHtml}</div>
      </li>`;
    }).join("");

    // Single delegated click listener? Keep direct fast step selection without full studio rebuild!
    tlEl.querySelectorAll(".step").forEach((li) => {
      li.addEventListener("click", () => {
        stopPlayback();
        selectStudioStepFast(parseInt(li.dataset.stepIdx, 10), allSteps, detail, run, false);
      });
    });
  }

  const activeStep = allSteps.find((s) => s.idx === state.studioSelectedStepIdx) || filtered[0] || allSteps[0];
  renderStepDetailTab(activeStep, detail, run, focusMeta);

  // Cache heavy static tabs (#art-kernel, #art-cuda, #art-shapes) per (taskId, focusModel, lang)!
  const staticKey = `${detail.id}__${state.studioFocusModel}__${state.lang}`;
  if (state.studioStaticCacheKey === staticKey) return;
  state.studioStaticCacheKey = staticKey;

  const kCode = run?.kernel_code || "";
  document.getElementById("art-kernel").innerHTML = `
    <div class="code-pane">
      <div class="code-pane__head"><span class="code-pane__badge code-pane__badge--ascend">Ascend C</span><span class="code-pane__file">csrc/kernel.cpp</span><span>· ${esc(focusMeta.name)} · ${run?.pass ? fmtX(run.speedup) + "×" : (run?.failure_category || "run")}</span><span class="spacer"></span><button id="copy-studio-kernel">${esc(l.btn_copy)}</button></div>
      <pre class="code" style="max-height:600px">${renderCodeLines(kCode, "cpp", 550)}</pre>
    </div>
  `;
  document.getElementById("copy-studio-kernel")?.addEventListener("click", (e) => copyText(kCode, e.currentTarget));

  const cuCode = detail.cuda_code || "", cudaLang = (detail.cuda_file || "").endsWith(".py") ? "python" : "cpp";
  document.getElementById("art-cuda").innerHTML = `
    <div class="code-pane">
      <div class="code-pane__head"><span class="code-pane__badge code-pane__badge--cuda">${cudaLang === "python" ? "TRITON" : "CUDA"}</span><span class="code-pane__file">${esc(detail.cuda_file || "reference.cu")}</span><span>· ${esc(detail.source_repo)} · H100 SXM5</span><span class="spacer"></span><button id="copy-studio-cuda">${esc(l.btn_copy)}</button></div>
      <pre class="code" style="max-height:600px">${renderCodeLines(cuCode, cudaLang, 550)}</pre>
    </div>
  `;
  document.getElementById("copy-studio-cuda")?.addEventListener("click", (e) => copyText(cuCode, e.currentTarget));

  const cases = run?.per_case || [], h100Lbl = detail.world_size > 1 ? "4× H100 SXM5" : "H100 SXM5";
  document.getElementById("art-shapes").innerHTML = cases.length ? `
    <div class="subhead"><span class="subhead__title">${isZh ? "最终盲测逐 Shape 遥测" : "Final Verified Per-Shape Telemetry"}</span><span class="subhead__note">${esc(focusMeta.name)} · Ascend 910B3</span></div>
    <table class="table" style="font-size:12.5px">
      <thead><tr><th style="position:static">Shape</th><th style="position:static" class="r">Roofline</th><th style="position:static" class="r">Ascend Op</th><th style="position:static" class="r">Eager</th><th style="position:static" class="r">${h100Lbl}</th><th style="position:static" class="r">${isZh ? "加速比" : "Speedup"}</th><th style="position:static" class="r">HAP</th><th style="position:static" class="r">vs H100</th></tr></thead>
      <tbody>${cases.map((c) => `<tr><td class="mono">${esc(c.name)}</td><td class="r num muted">${fmtUs(c.roofline_us)}</td><td class="r metric">${fmtUs(c.ascend_op_us)}</td><td class="r num muted">${fmtUs(c.ascend_eager_us)}</td><td class="r num" style="color:var(--m-h100)">${fmtUs(c.h100_cuda_us)}</td><td class="r metric">${fmtX(c.speedup_vs_eager)}<span class="u">×</span></td><td class="r num">${c.hap_pct != null ? c.hap_pct.toFixed(1) + "%" : "—"}</td><td class="r num">${c.h100_over_ascend != null ? fmtX(c.h100_over_ascend) + "×" : "—"}</td></tr>`).join("")}</tbody>
    </table>` : `<div class="empty-state"><b>${isZh ? "该运行暂无通过的逐 Shape 计时。" : "No verified per-shape timings for this run."}</b>${run?.fail_detail ? esc(run.fail_detail) : ""}</div>`;
}

function renderStepDetailTab(step, detail, run, focusMeta) {
  const el = document.getElementById("art-step"), isZh = state.lang === "zh";
  if (!step) {
    el.innerHTML = `<div class="empty-state"><b>${isZh ? "选择时间轴步骤或拖动上方曲线" : "Select a step on the timeline or scrub the curve"}</b></div>`;
    return;
  }
  const b = step.bench, isFinal = step.kind === "final_verify";
  const kindBadge = isFinal ? "FINAL VERIFIED · FULL SUITE" : step.kind === "dev_bench" ? "DEV_BENCH · VISIBLE SUBSET" : step.kind.toUpperCase();
  const metricsGrid = b ? `
    <div class="inspector__grid ${focusMeta.cls}">
      <div><div class="readout__label">${isFinal ? (isZh ? "范围" : "Scope") : (isZh ? "时刻" : "Timestamp")}</div><div class="readout__value" style="${isFinal ? "font-size:15px;padding-top:4px" : ""}">${isFinal ? `${b.shape_count || "All"} shapes` : fmtTime(step.elapsed_sec)}</div><div class="readout__sub">${isFinal ? "verify.py" : `dev_bench · ${detail.budget_min}:00`}</div></div>
      <div><div class="readout__label">${isFinal ? (isZh ? "盲测加速比" : "Verified Speedup") : (isZh ? "子集加速比" : "Subset Speedup")}</div><div class="readout__value">${b.speedup != null ? `${fmtX(b.speedup)}<span class="u">×</span>` : "FAIL"}</div><div class="readout__sub">Oracle ${fmtX(detail.oracle_speedup)}×</div></div>
      <div><div class="readout__label">HAP %</div><div class="readout__value">${b.hap_pct != null ? `${b.hap_pct.toFixed(1)}<span class="u">%</span>` : "—"}</div><div class="readout__sub">roofline</div></div>
      <div><div class="readout__label">${isZh ? "状态" : "Status"}</div><div class="readout__value" style="font-size:16px;padding-top:3px">${isFinal ? (b.all_ok ? `<span class="tag tag--best" style="background:var(--ink)">Verified Pass</span>` : `<span class="tag tag--fail">Verify Fail</span>`) : (b.is_new_best ? `<span class="tag tag--best">New Best</span>` : b.all_ok ? `<span class="tag tag--pass">All Pass</span>` : `<span class="tag tag--fail">Failed</span>`)}</div><div class="readout__sub">${isFinal ? (b.used_best_ckpt ? "best_checkpoint" : "workspace_final") : `best ${fmtX(b.best_speedup)}×`}</div></div>
    </div>` : `
    <div class="inspector__grid">
      <div><div class="readout__label">${isZh ? "步骤" : "Step"}</div><div class="readout__value">#${step.idx + 1}</div></div>
      <div><div class="readout__label">${isZh ? "已用时间" : "Elapsed"}</div><div class="readout__value">${fmtTime(step.elapsed_sec)}</div></div>
      <div><div class="readout__label">${isZh ? "工具" : "Tool"}</div><div class="readout__value" style="font-size:15px;padding-top:3px">${esc(step.tool || step.kind)}</div></div>
      <div><div class="readout__label">${isZh ? "最终结果" : "Final"}</div><div class="readout__value">${run?.pass ? `${fmtX(run.speedup)}<span class="u">×</span>` : "FAIL"}</div></div>
    </div>`;

  let bodyBlock = "";
  if (step.kind === "reasoning") {
    bodyBlock = `<div class="eyebrow" style="margin-bottom:8px">${isZh ? "内部推理过程" : "Internal Reasoning Trace"}</div><div class="prose" style="white-space:pre-wrap;font-family:var(--font-serif);font-style:italic;font-size:15px;padding-left:14px;border-left:2px solid var(--rule)">${esc(step.content)}</div>`;
  } else if (step.kind === "commentary") {
    bodyBlock = `<div class="eyebrow" style="margin-bottom:8px">${isZh ? "智能体说明" : "Agent Commentary"}</div><div class="prose" style="white-space:pre-wrap">${esc(step.content)}</div>`;
  } else if (step.kind === "code_edit") {
    const isDiff = (step.content || "").includes("*** Update File") || (step.content || "").includes("@@") || (step.content || "").includes("--- old ---");
    const lang = isDiff ? "diff" : (step.file || "").endsWith(".py") ? "python" : "cpp";
    bodyBlock = `<div class="code-pane"><div class="code-pane__head"><span class="code-pane__badge code-pane__badge--ascend">${isDiff ? "PATCH" : "EDIT"}</span><span class="code-pane__file">${esc(step.file || step.title)}</span></div><pre class="code" style="max-height:460px">${renderCodeLines(step.content, lang, 250)}</pre></div>`;
  } else {
    bodyBlock = `${step.content ? `<div class="eyebrow" style="margin-bottom:6px">${isZh ? "命令 / 输入" : "Command / Input"}</div><div class="term" style="max-height:180px;margin-bottom:14px"><span class="prompt">$ </span>${esc(step.content)}</div>` : ""}${step.output ? `<div class="eyebrow" style="margin-bottom:6px">${isZh ? "终端输出" : "Terminal Output"}</div><div class="term" style="max-height:380px">${renderTerminalOutput(step.output, 160)}</div>` : `<div class="muted" style="font-size:12.5px">${isZh ? "该步骤无终端输出。" : "No stdout captured for this step."}</div>`}`;
  }

  el.innerHTML = `<div class="inspector__title"><span class="badge ${isFinal ? "badge--solid" : "badge--soft"} mono">${esc(kindBadge)}</span><h3>${esc(step.title)}</h3></div>${metricsGrid}${bodyBlock}`;
}

function scrollTimelineToSelected(smooth = true) {
  const scrollBox = document.getElementById("tl-scroll");
  const sel = document.querySelector("#timeline .step.is-selected");
  if (scrollBox && sel) {
    scrollBox.scrollTo({ top: Math.max(0, sel.offsetTop - scrollBox.clientHeight * 0.32), behavior: smooth ? "smooth" : "instant" });
  }
}

/* ---------- Timeline Playback ------------------------------------------ */
function stopPlayback() {
  if (state.playbackTimer) { clearInterval(state.playbackTimer); state.playbackTimer = null; }
  const btn = document.getElementById("pb-play");
  if (btn) { btn.classList.remove("is-playing"); btn.innerHTML = `<svg viewBox="0 0 12 12"><path d="M3 1.5v9L10.5 6z"/></svg>`; }
}
async function stepPlayback(dir) {
  const detail = state.detailCache.get(state.studioTaskId);
  if (!detail) return;
  const traj = state.trajCache.get(`${state.studioTaskId}__${state.studioFocusModel}`);
  const allSteps = getTimelineSteps(detail, state.studioFocusModel, traj);
  const filtered = allSteps.filter((s) => {
    if (state.studioFilter === "all") return true;
    if (state.studioFilter === "best") return s.kind === "dev_bench" || s.kind === "final_verify";
    if (state.studioFilter === "think") return s.kind === "reasoning" || s.kind === "commentary";
    if (state.studioFilter === "cmd") return s.kind === "command" || s.kind === "build" || s.kind === "inspect";
    if (state.studioFilter === "edit") return s.kind === "code_edit";
    return true;
  });
  if (!filtered.length) return;
  let pos = filtered.findIndex((s) => s.idx === state.studioSelectedStepIdx);
  pos = pos < 0 ? 0 : (pos + dir + filtered.length) % filtered.length;
  selectStudioStepFast(filtered[pos].idx, allSteps, detail, detail.model_runs?.[state.studioFocusModel], true);
}
function togglePlayback() {
  if (state.playbackTimer) { stopPlayback(); return; }
  const btn = document.getElementById("pb-play");
  btn.classList.add("is-playing");
  btn.innerHTML = `<svg viewBox="0 0 12 12"><rect x="2.5" y="2" width="2.5" height="8"/><rect x="7" y="2" width="2.5" height="8"/></svg>`;
  state.playbackTimer = setInterval(() => stepPlayback(1), 1400);
}

/* ---------- Cached rAF Scroll-Spy -------------------------------------- */
const SECTION_IDS = ["leaderboard", "analysis", "tasks", "studio", "methodology"];
let _sectionTops = [];
function cacheSectionOffsets() {
  _sectionTops = SECTION_IDS.map((id) => ({ id, top: document.getElementById(id)?.offsetTop ?? 0 }));
}

/* ---------- Event Wiring & Boot ---------------------------------------- */
function bindGlobalControls() {
  document.querySelectorAll("#lang-toggle button").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });

  document.getElementById("theme-toggle").addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "light" : "dark");
    document.getElementById("theme-icon").innerHTML = isDark
      ? `<path d="M13.5 10.2A5.8 5.8 0 0 1 5.8 2.5a6 6 0 1 0 7.7 7.7Z"/>`
      : `<circle cx="8" cy="8" r="3.2"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4"/>`;
  });

  const navLinks = document.querySelectorAll("#primary-nav .nav__item");
  let scrollRaf = null;
  window.addEventListener("scroll", () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = null;
      const y = window.scrollY + 140;
      let current = "leaderboard";
      for (let i = 0; i < _sectionTops.length; i++) {
        if (_sectionTops[i].top <= y) current = _sectionTops[i].id;
      }
      navLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.nav === current));
    });
  }, { passive: true });
  window.addEventListener("resize", () => cacheSectionOffsets(), { passive: true });

  document.getElementById("lb-level-filter").addEventListener("change", (e) => { state.lbLevel = e.target.value; renderLeaderboardSection(); });
  document.getElementById("lb-domain-filter").addEventListener("change", (e) => { state.lbDomain = e.target.value; renderLeaderboardSection(); });

  document.querySelectorAll("#tier-metric-seg .seg__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tierMetric = btn.dataset.m;
      document.querySelectorAll("#tier-metric-seg .seg__btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      const agg = computeFilteredLeaderboard(state.lbLevel, state.lbDomain);
      renderLevelMultiples(document.getElementById("level-multiples"), agg.byLevel, agg.oracleByLevel, state.tierMetric);
    });
  });

  document.querySelectorAll("#anytime-seg .seg__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.anytimeVariant = btn.dataset.v;
      document.querySelectorAll("#anytime-seg .seg__btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderAnytimeChart(document.getElementById("anytime-chart"), state.leaderboard.models, state.anytimeVariant);
    });
  });

  document.getElementById("h2h-model-a").addEventListener("change", (e) => { state.h2hModelA = e.target.value; renderH2HComparator(); });
  document.getElementById("h2h-model-b").addEventListener("change", (e) => { state.h2hModelB = e.target.value; renderH2HComparator(); });
  document.getElementById("h2h-swap").addEventListener("click", () => {
    const tmp = state.h2hModelA; state.h2hModelA = state.h2hModelB; state.h2hModelB = tmp;
    document.getElementById("h2h-model-a").value = state.h2hModelA;
    document.getElementById("h2h-model-b").value = state.h2hModelB;
    renderH2HComparator();
  });

  document.querySelectorAll("#lvl-pills .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filterLvl = btn.dataset.lvl;
      document.querySelectorAll("#lvl-pills .pill").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderTasksTable();
    });
  });
  document.querySelectorAll("#world-seg .seg__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filterWorld = btn.dataset.world;
      document.querySelectorAll("#world-seg .seg__btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderTasksTable();
    });
  });
  document.getElementById("task-search").addEventListener("input", (e) => { state.filterSearch = e.target.value; renderTasksTable(); });
  document.getElementById("task-status-filter").addEventListener("change", (e) => { state.filterStatus = e.target.value; renderTasksTable(); });
  document.getElementById("task-sort").addEventListener("change", (e) => { state.taskSort = e.target.value; renderTasksTable(); });
  document.getElementById("btn-export-csv").addEventListener("click", exportFilteredCSV);

  document.getElementById("tasks-body").addEventListener("click", (e) => {
    const trajBtn = e.target.closest("[data-open-traj]");
    if (trajBtn) { e.stopPropagation(); openInStudio(trajBtn.dataset.openTraj); return; }
    const tr = e.target.closest("tr[data-tid]");
    if (tr) openTaskDrawer(tr.dataset.tid);
  });

  document.getElementById("drawer-scrim").addEventListener("click", closeTaskDrawer);
  document.querySelectorAll("#drawer-tabs .tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      state.drawerTab = target;
      document.querySelectorAll("#drawer-tabs .tab").forEach((t) => t.classList.toggle("is-active", t === tab));
      document.querySelectorAll("#task-drawer .tabpanel").forEach((p) => p.classList.toggle("is-active", p.id === target));
    });
  });

  const pickerBtn = document.getElementById("studio-task-picker"), pickerPop = document.getElementById("picker-pop"), pickerSearch = document.getElementById("picker-search");
  pickerBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = !pickerPop.classList.contains("is-open");
    pickerPop.classList.toggle("is-open", open);
    pickerBtn.setAttribute("aria-expanded", String(open));
    if (open) { renderTaskPickerList(pickerSearch.value); pickerSearch.focus(); }
  });
  pickerSearch.addEventListener("input", (e) => renderTaskPickerList(e.target.value));
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".picker-wrap")) { pickerPop.classList.remove("is-open"); pickerBtn.setAttribute("aria-expanded", "false"); }
  });
  document.getElementById("btn-studio-open-task").addEventListener("click", () => { if (state.studioTaskId) openTaskDrawer(state.studioTaskId); });

  const rerenderStudio = () => {
    const d = state.detailCache.get(state.studioTaskId), t = state.trajCache.get(`${state.studioTaskId}__${state.studioFocusModel}`);
    if (d) renderStudio(d, t);
  };
  document.getElementById("preset-top4").addEventListener("click", () => {
    const d = state.detailCache.get(state.studioTaskId);
    if (!d) return;
    state.studioVisibleModels = pickTop4ModelsForTask(d, state.studioFocusModel);
    rerenderStudio();
  });
  document.getElementById("preset-all10").addEventListener("click", () => { state.studioVisibleModels = [...MODEL_ORDER]; rerenderStudio(); });
  document.getElementById("preset-focus").addEventListener("click", () => { state.studioVisibleModels = [state.studioFocusModel]; rerenderStudio(); });

  document.querySelectorAll("#tl-filter .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopPlayback();
      state.studioFilter = btn.dataset.f;
      document.querySelectorAll("#tl-filter .pill").forEach((b) => b.classList.toggle("is-active", b === btn));
      const d = state.detailCache.get(state.studioTaskId), t = state.trajCache.get(`${state.studioTaskId}__${state.studioFocusModel}`);
      if (d) renderTimelineAndInspector(d, t, getTimelineSteps(d, state.studioFocusModel, t));
    });
  });

  document.querySelectorAll("#art-tabs .tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      state.studioArtTab = target;
      document.querySelectorAll("#art-tabs .tab").forEach((t) => t.classList.toggle("is-active", t === tab));
      document.querySelectorAll("#studio .replay__pane:last-child .tabpanel").forEach((p) => p.classList.toggle("is-active", p.id === target));
    });
  });

  document.getElementById("pb-prev").addEventListener("click", () => { stopPlayback(); stepPlayback(-1); });
  document.getElementById("pb-next").addEventListener("click", () => { stopPlayback(); stepPlayback(1); });
  document.getElementById("pb-play").addEventListener("click", togglePlayback);

  document.addEventListener("keydown", (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "");
    if (e.key === "/" && !typing) {
      e.preventDefault();
      const inp = document.getElementById("task-search");
      inp.focus(); inp.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (e.key === "Escape") {
      if (state.drawerTaskId) closeTaskDrawer();
      pickerPop.classList.remove("is-open");
    } else if (!typing && !state.drawerTaskId) {
      if (e.key === "ArrowLeft") stepPlayback(-1);
      else if (e.key === "ArrowRight") stepPlayback(1);
    }
  });
}

async function boot() {
  try {
    const core = window.__C2A_CORE__;
    if (!core) throw new Error("Core dataset (./data/core_data.js) did not load.");
    const { meta, leaderboard, tasks, trajIndex } = core;

    state.meta = meta;
    state.leaderboard = leaderboard;
    state.tasks = tasks;
    state.taskMap = new Map(tasks.map((t) => [t.id, t]));
    state.trajIndex = trajIndex;

    populateH2HSelectors();
    bindGlobalControls();
    applyStaticTranslations();
    renderMasthead();
    renderLeaderboardSection();
    renderMatrix(document.getElementById("matrix-scroll"), state.tasks, (tid) => openTaskDrawer(tid), (tid, mid) => openInStudio(tid, mid));
    renderAnalysisSection();
    renderTasksTable();

    const preferredStart = trajIndex.find((x) => x.task_id === "l1-audio-log-mel-pcen")?.task_id || tasks[0]?.id;
    if (preferredStart) await loadStudioTask(preferredStart, "gpt-6.3-astra");
    cacheSectionOffsets();

    if (window.location.hash && window.location.hash.length > 1) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
    }
  } catch (err) {
    console.error("Failed to initialize C2A-Kernel-Bench app:", err);
    const errHost = document.getElementById("arch-strip") || document.getElementById("lb-body");
    if (errHost) errHost.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><b>Failed to load benchmark data</b>${esc(err.message)}</div>`;
  }
}

boot();

})();
