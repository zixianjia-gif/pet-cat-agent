"use client";

import { useMemo, useState } from "react";
import type { CSSProperties } from "react";

type View = "workspace" | "data" | "model" | "queue" | "results";

type Candidate = {
  id: string;
  label: string;
  kind: "利用" | "探索" | "边界" | "复验";
  composition: string;
  zn: number;
  mg: number;
  al: number;
  loading: number;
  temperature: number;
  time: number;
  ratio: number;
  stirring: number;
  yield: number;
  low: number;
  high: number;
  conversion: number;
  uncertainty: "低" | "中" | "高";
  reason: string;
  distance: string;
  score: number;
};

const baseCandidates: Candidate[] = [
  {
    id: "PET_BO_R03_E04",
    label: "高预期提升",
    kind: "利用",
    composition: "Zn₀.₃₅Mg₀.₄₅Al₀.₂₀Oₓ",
    zn: 35,
    mg: 45,
    al: 20,
    loading: 0.6,
    temperature: 190,
    time: 55,
    ratio: 4.5,
    stirring: 500,
    yield: 84.6,
    low: 78.4,
    high: 90.1,
    conversion: 98.1,
    uncertainty: "中",
    reason: "在已验证的高转化区域内，预计可缩短 20 分钟反应时间。",
    distance: "邻近 EXP_0021、EXP_0048",
    score: 92,
  },
  {
    id: "PET_BO_R03_E05",
    label: "探索高 Zn 区",
    kind: "探索",
    composition: "Zn₀.₅₅Mg₀.₂₅Al₀.₂₀Oₓ",
    zn: 55,
    mg: 25,
    al: 20,
    loading: 0.7,
    temperature: 185,
    time: 65,
    ratio: 5.0,
    stirring: 500,
    yield: 82.9,
    low: 72.8,
    high: 90.8,
    conversion: 97.3,
    uncertainty: "高",
    reason: "补齐高 Zn / 低温数据空白，信息增益最高。",
    distance: "最近实验距离 0.31",
    score: 86,
  },
  {
    id: "PET_BO_R03_E06",
    label: "低催化剂负载",
    kind: "边界",
    composition: "Zn₀.₂₅Mg₀.₅₅Al₀.₂₀Oₓ",
    zn: 25,
    mg: 55,
    al: 20,
    loading: 0.35,
    temperature: 195,
    time: 60,
    ratio: 4.0,
    stirring: 550,
    yield: 81.7,
    low: 75.2,
    high: 87.6,
    conversion: 96.8,
    uncertainty: "中",
    reason: "测试 0.35 wt% 负载边界，评估单位收率催化剂成本。",
    distance: "邻近 EXP_0037",
    score: 81,
  },
  {
    id: "PET_BO_R03_E07",
    label: "重复性检查",
    kind: "复验",
    composition: "Zn₀.₃₅Mg₀.₄₅Al₀.₂₀Oₓ",
    zn: 35,
    mg: 45,
    al: 20,
    loading: 0.6,
    temperature: 190,
    time: 55,
    ratio: 4.5,
    stirring: 500,
    yield: 84.6,
    low: 80.1,
    high: 88.9,
    conversion: 98.1,
    uncertainty: "低",
    reason: "与本轮首选条件平行复验，用于估计实验噪声。",
    distance: "重复 PET_BO_R03_E04",
    score: 76,
  },
];

const traceRecords = [
  { id: "EXP_0048", catalyst: "Zn₀.₃Mg₀.₅Al₀.₂Oₓ", temp: 190, time: 70, ratio: 4.5, yield: 82.4, source: "10.1016/j.jece.2024.112408", quality: "A" },
  { id: "EXP_0043", catalyst: "ZnO / MgO", temp: 195, time: 60, ratio: 5.0, yield: 80.8, source: "内部实验 · LAB-24-071", quality: "A" },
  { id: "EXP_0037", catalyst: "Mg₀.₆Al₀.₄Oₓ", temp: 190, time: 75, ratio: 4.0, yield: 77.2, source: "CN114315720A · 表 3", quality: "B" },
  { id: "EXP_0029", catalyst: "Zn(OAc)₂", temp: 185, time: 90, ratio: 5.0, yield: 74.6, source: "10.1021/acssuschemeng.3c04112", quality: "B" },
  { id: "EXP_0021", catalyst: "Zn₀.₄Mg₀.₄Al₀.₂Oₓ", temp: 190, time: 65, ratio: 4.5, yield: 81.9, source: "内部实验 · LAB-24-052", quality: "A" },
];

const navItems: { id: View; label: string; short: string }[] = [
  { id: "workspace", label: "优化工作台", short: "OV" },
  { id: "data", label: "数据与溯源", short: "DT" },
  { id: "model", label: "模型评估", short: "ML" },
  { id: "queue", label: "实验队列", short: "EX" },
  { id: "results", label: "结果回传", short: "QC" },
];

function Metric({ label, value, unit, delta }: { label: string; value: string; unit?: string; delta: string }) {
  return (
    <article className="metric-card">
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}<small>{unit}</small></div>
      <div className="metric-delta">{delta}</div>
    </article>
  );
}

export default function Home() {
  const [activeView, setActiveView] = useState<View>("workspace");
  const [temperatureLimit, setTemperatureLimit] = useState(200);
  const [timeLimit, setTimeLimit] = useState(90);
  const [loadingLimit, setLoadingLimit] = useState(1);
  const [selectedId, setSelectedId] = useState(baseCandidates[0].id);
  const [approved, setApproved] = useState<string[]>([]);
  const [batchRound, setBatchRound] = useState(3);
  const [showGoal, setShowGoal] = useState(false);
  const [sopCandidate, setSopCandidate] = useState<Candidate | null>(null);
  const [toast, setToast] = useState("");
  const [qcComplete, setQcComplete] = useState(false);
  const [query, setQuery] = useState("");
  const [traceOpen, setTraceOpen] = useState<(typeof traceRecords)[number] | null>(null);

  const candidates = useMemo(() => baseCandidates.map((candidate, index) => ({
    ...candidate,
    id: candidate.id.replace("R03", `R${String(batchRound).padStart(2, "0")}`),
    temperature: Math.min(candidate.temperature, temperatureLimit),
    time: Math.min(candidate.time, timeLimit),
    loading: Math.min(candidate.loading, loadingLimit),
    yield: Number(Math.max(68, candidate.yield - Math.max(0, 190 - temperatureLimit) * 0.25 - index * (batchRound - 3) * 0.15).toFixed(1)),
  })), [batchRound, temperatureLimit, timeLimit, loadingLimit]);

  const selected = candidates.find((item) => item.id === selectedId) ?? candidates[0];
  const filteredRecords = traceRecords.filter((record) => `${record.id}${record.catalyst}${record.source}`.toLowerCase().includes(query.toLowerCase()));

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }

  function generateBatch() {
    const nextRound = batchRound + 1;
    setBatchRound(nextRound);
    const nextId = baseCandidates[0].id.replace("R03", `R${String(nextRound).padStart(2, "0")}`);
    setSelectedId(nextId);
    setShowGoal(false);
    notify(`第 ${nextRound} 轮候选已生成，4/4 通过硬约束`);
  }

  function approveCandidate(candidate: Candidate) {
    if (!approved.includes(candidate.id)) setApproved((items) => [...items, candidate.id]);
    setSopCandidate(candidate);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => setActiveView("workspace")} aria-label="回到优化工作台">
          <span className="brand-mark"><i /><i /><i /></span>
          <span><strong>PET_cat_sinopec</strong><small>科研优化智能体</small></span>
        </button>

        <nav aria-label="主要导航">
          <p className="nav-caption">闭环工作流</p>
          {navItems.map((item) => (
            <button key={item.id} className={`nav-item ${activeView === item.id ? "active" : ""}`} onClick={() => setActiveView(item.id)}>
              <span className="nav-icon">{item.short}</span>{item.label}
              {item.id === "queue" && <b>4</b>}
            </button>
          ))}
        </nav>

        <div className="sidebar-status">
          <div className="status-head"><span className="pulse-dot" />系统就绪</div>
          <p>代理模型 v0.8.3</p>
          <div className="mini-progress"><span style={{ width: "78%" }} /></div>
          <small>168 条已验证实验</small>
        </div>
        <div className="user-chip"><span>贾</span><div><strong>贾实验员</strong><small>实验负责人</small></div><button aria-label="账户菜单">···</button></div>
      </aside>

      <main>
        <header className="topbar">
          <div className="breadcrumbs"><span>PET 乙二醇解</span><b>/</b><strong>{navItems.find((item) => item.id === activeView)?.label}</strong></div>
          <div className="top-actions">
            <span className="demo-pill">演示数据</span>
            <button className="icon-button" aria-label="通知">●<sup>2</sup></button>
            <button className="outline-button" onClick={() => setShowGoal(true)}>调整目标</button>
          </div>
        </header>

        {activeView === "workspace" && (
          <div className="page workspace-page">
            <section className="page-title-row">
              <div>
                <span className="eyebrow">ROUND {String(batchRound).padStart(2, "0")} · ACTIVE LEARNING</span>
                <h1>让下一组实验，带来最多信息。</h1>
                <p>在安全边界内协同优化 Zn–Mg–Al 催化剂组成与反应工艺。</p>
              </div>
              <button className="primary-button" onClick={() => setShowGoal(true)}><span>＋</span>生成新一批实验</button>
            </section>

            <section className="loop-strip" aria-label="科研智能体当前进度">
              {["目标", "检索", "数据", "模型", "候选", "约束", "审批", "SOP"].map((step, index) => (
                <div key={step} className={index < 6 ? "done" : index === 6 ? "current" : ""}>
                  <span>{index < 6 ? "✓" : index + 1}</span><b>{step}</b>{index < 7 && <i />}
                </div>
              ))}
            </section>

            <section className="metrics-grid">
              <Metric label="当前最佳分离收率" value="82.4" unit="%" delta="↑ 6.4% · 较首轮" />
              <Metric label="模型外推 RMSE" value="4.7" unit="%" delta="↓ 0.8 · 文献来源外推" />
              <Metric label="预测区间覆盖率" value="91.2" unit="%" delta="目标 90% · 已校准" />
              <Metric label="累计实验节省" value="11" unit="次" delta="对比随机搜索回放" />
            </section>

            <div className="work-grid">
              <section className="panel candidate-panel">
                <div className="panel-heading">
                  <div><span className="section-kicker">BATCH {String(batchRound).padStart(2, "0")}</span><h2>候选实验</h2></div>
                  <div className="batch-legend"><span><i className="dot exploit" />利用</span><span><i className="dot explore" />探索</span><button aria-label="更多操作">···</button></div>
                </div>
                <div className="candidate-list">
                  {candidates.map((candidate, index) => {
                    const isSelected = candidate.id === selected.id;
                    const isApproved = approved.includes(candidate.id);
                    return (
                      <button key={candidate.id} onClick={() => setSelectedId(candidate.id)} className={`candidate-row ${isSelected ? "selected" : ""}`}>
                        <span className={`rank rank-${index + 1}`}>{String(index + 1).padStart(2, "0")}</span>
                        <span className="candidate-main">
                          <span className="candidate-top"><strong>{candidate.id}</strong><em className={`type-${candidate.kind}`}>{candidate.kind}</em>{isApproved && <em className="approved">已审批</em>}</span>
                          <b>{candidate.composition}</b>
                          <small>{candidate.temperature} ℃ · {candidate.time} min · {candidate.loading} wt% · EG/PET {candidate.ratio}:1</small>
                        </span>
                        <span className="prediction"><small>预测 BHET</small><strong>{candidate.yield}%</strong><em>{candidate.low}—{candidate.high}%</em></span>
                        <span className="score"><i style={{ "--score": `${candidate.score}%` } as CSSProperties} /><small>{candidate.score}</small></span>
                      </button>
                    );
                  })}
                </div>
                <div className="panel-foot"><span>4 个候选均通过温度、时间、负载量、元素与设备约束</span><button onClick={() => setActiveView("queue")}>查看实验队列 →</button></div>
              </section>

              <aside className="panel detail-panel">
                <div className="detail-head"><div><span>当前选择</span><h3>{selected.id}</h3></div><span className="pass-badge">✓ 约束通过</span></div>
                <div className="composition-card">
                  <div className="comp-top"><span className="molecule-mark"><i /><i /><i /></span><div><small>催化剂组成</small><strong>{selected.composition}</strong></div></div>
                  <div className="fraction-bar"><span style={{ width: `${selected.zn}%` }} /><span style={{ width: `${selected.mg}%` }} /><span style={{ width: `${selected.al}%` }} /></div>
                  <div className="fraction-legend"><span>Zn {selected.zn}%</span><span>Mg {selected.mg}%</span><span>Al {selected.al}%</span></div>
                </div>
                <div className="detail-section">
                  <h4>为什么推荐</h4>
                  <p>{selected.reason}</p>
                  <div className="reason-tags"><span>EI +{selected.score}%</span><span>{selected.distance}</span></div>
                </div>
                <div className="detail-section prediction-box">
                  <div><small>PET 转化率</small><strong>{selected.conversion}%</strong></div>
                  <div><small>不确定性</small><strong className={`uncertainty-${selected.uncertainty}`}>{selected.uncertainty}</strong></div>
                </div>
                <div className="constraint-list">
                  <span><i>✓</i>反应器温度 ≤ {temperatureLimit} ℃</span>
                  <span><i>✓</i>禁用元素未检出</span>
                  <span><i>✓</i>组成可合成性通过</span>
                </div>
                <button className="approve-button" onClick={() => approveCandidate(selected)}>{approved.includes(selected.id) ? "查看已生成 SOP" : "审批并生成 SOP"}<span>→</span></button>
              </aside>
            </div>
          </div>
        )}

        {activeView === "data" && (
          <div className="page">
            <section className="page-title-row compact"><div><span className="eyebrow">TRACEABLE DATASET</span><h1>数据与溯源</h1><p>每个数值都能回到原文、表格或内部实验记录。</p></div><button className="primary-button" onClick={() => notify("已创建空白实验记录")}>＋ 新建记录</button></section>
            <section className="data-summary">
              <div><span>168</span><small>已验证实验</small></div><div><span>47</span><small>文献与专利</small></div><div><span>93.8%</span><small>核心字段完整率</small></div><div><span>76</span><small>金标准记录</small></div>
            </section>
            <section className="panel table-panel">
              <div className="table-toolbar"><div><h2>PET 乙二醇解记录</h2><span>仅显示通过规则校验的数据</span></div><label className="search"><span>⌕</span><input aria-label="搜索实验记录" placeholder="搜索实验、催化剂或 DOI" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
              <div className="table-wrap"><table><thead><tr><th>实验 ID</th><th>催化剂</th><th>温度</th><th>时间</th><th>EG/PET</th><th>BHET 分离收率</th><th>来源</th><th>质量</th></tr></thead><tbody>{filteredRecords.map((record) => <tr key={record.id} onClick={() => setTraceOpen(record)}><td><strong>{record.id}</strong></td><td>{record.catalyst}</td><td>{record.temp} ℃</td><td>{record.time} min</td><td>{record.ratio}:1</td><td><b className="yield-cell">{record.yield}%</b></td><td><button className="source-link">{record.source}</button></td><td><span className={`quality quality-${record.quality}`}>{record.quality}</span></td></tr>)}</tbody></table></div>
              <div className="table-footer"><span>显示 {filteredRecords.length} / 168 条记录</span><div><button disabled>←</button><b>1</b><button>2</button><button>3</button><button>→</button></div></div>
            </section>
          </div>
        )}

        {activeView === "model" && (
          <div className="page">
            <section className="page-title-row compact"><div><span className="eyebrow">SURROGATE MODEL · V0.8.3</span><h1>模型评估</h1><p>以文献来源外推为主，避免相似实验泄漏到测试集。</p></div><button className="outline-button" onClick={() => notify("评估报告已加入导出队列")}>导出评估报告</button></section>
            <section className="metrics-grid model-metrics"><Metric label="外推 R²" value="0.78" delta="按文献来源划分" /><Metric label="RMSE" value="4.7" unit="%" delta="BHET 分离收率" /><Metric label="MAE" value="3.5" unit="%" delta="外部测试集 n=34" /><Metric label="区间覆盖率" value="91.2" unit="%" delta="90% 置信区间" /></section>
            <div className="model-grid">
              <section className="panel chart-panel"><div className="panel-heading"><div><span className="section-kicker">CALIBRATION</span><h2>预测值 vs. 实测值</h2></div><span className="model-chip">Gaussian Process</span></div><div className="scatter-chart"><div className="axis-y">实测 BHET 收率 (%)</div><div className="plot"><span className="diagonal" />{[[14,74],[24,63],[31,57],[39,51],[45,45],[52,41],[57,35],[63,30],[68,25],[73,20],[78,17],[82,13],[88,10],[60,23],[43,38],[27,69]].map(([x,y],i)=><i key={i} className={i > 11 ? "test" : "train"} style={{left:`${x}%`,top:`${y}%`}} />)}<div className="plot-labels"><span>60</span><span>70</span><span>80</span><span>90</span></div></div><div className="axis-x">预测 BHET 分离收率 (%)</div><div className="chart-legend"><span><i className="train" />训练集</span><span><i className="test" />外部测试集</span><em>虚线 = 理想预测</em></div></div></section>
              <section className="panel feature-panel"><div className="panel-heading"><div><span className="section-kicker">FEATURE SIGNAL</span><h2>特征贡献</h2></div></div><div className="feature-bars">{[["反应温度",86],["反应时间",73],["Zn 摩尔分数",64],["催化剂负载量",51],["EG/PET 质量比",43],["BET 比表面积",29]].map(([name,value])=><div key={name as string}><span>{name}</span><i><b style={{width:`${value}%`}} /></i><em>{value}</em></div>)}</div><div className="model-note"><span>i</span><p><strong>模型解释提示</strong>贡献度描述当前数据中的预测信号，不等同于因果关系。</p></div></section>
            </div>
          </div>
        )}

        {activeView === "queue" && (
          <div className="page">
            <section className="page-title-row compact"><div><span className="eyebrow">HUMAN IN THE LOOP</span><h1>实验队列</h1><p>只有经负责人审批的实验才能释放正式 SOP。</p></div><button className="primary-button" onClick={() => setActiveView("workspace")}>返回候选工作台</button></section>
            <section className="queue-board">
              {["待审批", "SOP 已释放", "执行中", "等待质控"].map((column, colIndex) => <div className="queue-column" key={column}><div className="queue-column-head"><h3>{column}</h3><span>{colIndex === 0 ? candidates.length - approved.length : colIndex === 1 ? approved.length : colIndex === 2 ? 1 : 2}</span></div>{colIndex === 0 && candidates.filter(c=>!approved.includes(c.id)).map(c=><article className="queue-card" key={c.id}><div><span className={`queue-type type-${c.kind}`}>{c.kind}</span><small>{c.id}</small></div><h4>{c.composition}</h4><p>{c.temperature} ℃ · {c.time} min · {c.loading} wt%</p><button onClick={()=>approveCandidate(c)}>审批 →</button></article>)}{colIndex === 1 && approved.map(id=>{const c=candidates.find(item=>item.id===id);return c?<article className="queue-card approved-card" key={id}><div><span className="queue-type approved">已审批</span><small>{id}</small></div><h4>{c.composition}</h4><p>SOP-PET-{id.slice(-3)} · v1.0</p><button onClick={()=>setSopCandidate(c)}>查看 SOP →</button></article>:null})}{colIndex === 2 && <article className="queue-card muted-card"><div><span className="queue-type running">执行中</span><small>PET_BO_R02_E04</small></div><h4>190 ℃ 保温阶段</h4><p>已运行 37 / 55 min</p><div className="run-progress"><i style={{width:"67%"}} /></div></article>}{colIndex === 3 && ["PET_BO_R02_E02","PET_BO_R02_E03"].map(id=><article className="queue-card" key={id}><div><span className="queue-type waiting">待 QC</span><small>{id}</small></div><h4>原始文件已齐全</h4><p>等待质量平衡检查</p><button onClick={()=>setActiveView("results")}>开始质控 →</button></article>)}</div>)}
            </section>
          </div>
        )}

        {activeView === "results" && (
          <div className="page">
            <section className="page-title-row compact"><div><span className="eyebrow">RESULT INGESTION</span><h1>结果回传与质控</h1><p>原始文件和结构化结果必须同时通过检查，才能进入训练集。</p></div><span className="draft-badge">草稿自动保存</span></section>
            <div className="result-grid">
              <section className="panel result-form"><div className="panel-heading"><div><span className="section-kicker">PET_BO_R02_E02</span><h2>结构化实验结果</h2></div><span className="pass-badge">SOP v1.0 匹配</span></div><div className="form-grid"><label>实际最高温度 <span><input defaultValue="191.3" />℃</span></label><label>实际反应时间 <span><input defaultValue="55" />min</span></label><label>PET 转化率 <span><input defaultValue="97.4" />%</span></label><label>BHET HPLC 收率 <span><input defaultValue="86.2" />%</span></label><label>BHET 分离收率 <span><input defaultValue="81.7" />%</span></label><label>BHET 纯度 <span><input defaultValue="98.3" />%</span></label><label>低聚物比例 <span><input defaultValue="9.4" />%</span></label><label>催化剂回收质量 <span><input defaultValue="0.48" />g</span></label></div><label className="full-label">操作员备注<textarea defaultValue="过滤速度慢于预期；滤饼颜色与基准实验一致。" /></label><div className="upload-box"><span>＋</span><div><strong>上传原始实验文件</strong><p>温压曲线、HPLC、NMR、产物照片 · CSV / PDF / ZIP</p></div><input type="file" multiple aria-label="上传原始实验文件" onChange={()=>notify("原始文件已加入待上传列表")}/></div><div className="form-actions"><button className="outline-button" onClick={()=>notify("草稿已保存")}>保存草稿</button><button className="primary-button" onClick={()=>{setQcComplete(true);notify("7 项质控全部通过")}}>运行质控检查</button></div></section>
              <aside className="panel qc-panel"><div className="panel-heading"><div><span className="section-kicker">AUTOMATED QC</span><h2>质量检查</h2></div>{qcComplete?<span className="pass-badge">7 / 7 通过</span>:<span className="pending-badge">待运行</span>}</div><div className={`qc-score ${qcComplete?"complete":""}`}><div><strong>{qcComplete?"A":"—"}</strong><span>数据质量等级</span></div><i style={{"--qc":qcComplete?"96%":"6%"} as CSSProperties}/></div><div className="qc-list">{["投料质量平衡在 ±3% 内","收率定义与 SOP 一致","校准曲线范围有效","实际温度偏差 < 2 ℃","平行实验 RSD < 5%","未识别到异常值","6 类原始文件齐全"].map((item,index)=><span key={item} className={qcComplete?"passed":""}><i>{qcComplete?"✓":index+1}</i>{item}</span>)}</div><button className="approve-button" disabled={!qcComplete} onClick={()=>notify("记录已锁定并加入模型更新队列")}>锁定记录并更新模型 <span>→</span></button></aside>
            </div>
          </div>
        )}
      </main>

      {showGoal && <div className="modal-layer" role="dialog" aria-modal="true" aria-label="设置优化目标"><button className="modal-backdrop" onClick={()=>setShowGoal(false)} aria-label="关闭"/><section className="goal-drawer"><div className="drawer-head"><div><span className="eyebrow">OPTIMIZATION BRIEF</span><h2>定义下一轮目标</h2></div><button onClick={()=>setShowGoal(false)} aria-label="关闭">×</button></div><div className="goal-callout"><span>BHET</span><div><strong>最大化分离收率</strong><p>同时压缩反应时间和催化剂成本</p></div></div><label className="slider-label"><span>最高反应温度 <b>{temperatureLimit} ℃</b></span><input type="range" min="170" max="210" value={temperatureLimit} onChange={e=>setTemperatureLimit(Number(e.target.value))}/><small><i>170 ℃</i><i>210 ℃</i></small></label><label className="slider-label"><span>最长反应时间 <b>{timeLimit} min</b></span><input type="range" min="45" max="120" value={timeLimit} onChange={e=>setTimeLimit(Number(e.target.value))}/><small><i>45 min</i><i>120 min</i></small></label><label className="slider-label"><span>催化剂最大用量 <b>{loadingLimit.toFixed(2)} wt%</b></span><input type="range" min="0.25" max="1.5" step="0.05" value={loadingLimit} onChange={e=>setLoadingLimit(Number(e.target.value))}/><small><i>0.25 wt%</i><i>1.50 wt%</i></small></label><div className="field-block"><span>允许元素</span><div className="tag-input"><b>Zn ×</b><b>Mg ×</b><b>Al ×</b><input aria-label="添加允许元素" placeholder="添加…"/></div></div><div className="field-block"><span>禁用元素</span><div className="forbidden-tags"><b>Pb</b><b>Cd</b><b>Cr</b></div></div><div className="hard-constraint"><span>✓</span><p><strong>5 项硬约束已启用</strong>设备上限、元素禁用、组成和为 1、可合成性、操作安全范围。</p></div><div className="drawer-actions"><button className="outline-button" onClick={()=>setShowGoal(false)}>取消</button><button className="primary-button" onClick={generateBatch}>运行优化器并生成 4 个候选</button></div></section></div>}

      {sopCandidate && <div className="modal-layer" role="dialog" aria-modal="true" aria-label="实验 SOP"><button className="modal-backdrop" onClick={()=>setSopCandidate(null)} aria-label="关闭"/><section className="sop-modal"><div className="sop-top"><div><span className="sop-brand">PET_cat_sinopec / SOP</span><small>受控文件 · v1.0</small></div><button onClick={()=>setSopCandidate(null)} aria-label="关闭">×</button></div><div className="sop-title"><span>已审批</span><h2>{sopCandidate.id}</h2><p>Zn–Mg–Al 复合氧化物催化 PET 乙二醇解</p></div><div className="sop-summary"><div><small>催化剂</small><strong>{sopCandidate.composition}</strong></div><div><small>反应程序</small><strong>{sopCandidate.temperature} ℃ / {sopCandidate.time} min</strong></div><div><small>投料比</small><strong>EG/PET = {sopCandidate.ratio}:1</strong></div></div><ol className="sop-steps"><li><span>01</span><div><strong>投料与准备</strong><p>加入干燥 PET 瓶片 20.00 g、乙二醇 {(20*sopCandidate.ratio).toFixed(2)} g，以及催化剂 {(20*sopCandidate.loading/100).toFixed(3)} g。记录全部批次与实称值。</p></div></li><li><span>02</span><div><strong>升温与反应</strong><p>以 500 rpm 搅拌升温至 {sopCandidate.temperature} ℃；达到设定温度后计时 {sopCandidate.time} min，温度偏差控制在 ±2 ℃。</p></div></li><li><span>03</span><div><strong>取样与分析</strong><p>在 0、30 min 和终点取样；按方法 HPLC-BHET-03 测定分析收率，冷却后结晶、过滤并计算分离收率。</p></div></li><li><span>04</span><div><strong>安全与废物</strong><p>佩戴耐热手套及护目镜；确保冷凝回流畅通。含乙二醇液相与金属催化剂固体分别收集。</p></div></li></ol><div className="sop-sign"><div><small>推荐依据</small><p>{sopCandidate.reason}</p></div><span><small>审批人</small><strong>贾实验员 · 已电子签署</strong></span></div><div className="sop-actions"><button className="outline-button" onClick={()=>notify("SOP 已复制到实验记录")}>复制参数</button><button className="primary-button" onClick={()=>{setSopCandidate(null);setActiveView("queue");notify("SOP 已释放到实验队列")}}>释放到实验队列</button></div></section></div>}

      {traceOpen && <div className="modal-layer" role="dialog" aria-modal="true" aria-label="数据溯源"><button className="modal-backdrop" onClick={()=>setTraceOpen(null)} aria-label="关闭"/><section className="trace-drawer"><div className="drawer-head"><div><span className="eyebrow">FIELD PROVENANCE</span><h2>{traceOpen.id}</h2></div><button onClick={()=>setTraceOpen(null)}>×</button></div><div className="trace-field"><small>字段</small><strong>BHET 分离收率</strong><b>{traceOpen.yield} <i>%</i></b></div><dl><dt>来源文档</dt><dd>{traceOpen.source}</dd><dt>定位</dt><dd>第 6 页 · Table 2 · Row 4</dd><dt>原始文本</dt><dd className="quote">“The isolated BHET yield reached {traceOpen.yield}% under the optimized glycolysis conditions.”</dd><dt>提取方式</dt><dd>LLM + 数值规则校验</dd><dt>置信度</dt><dd>0.98</dd><dt>复核状态</dt><dd><span className="pass-badge">人工已验证</span></dd></dl><div className="trace-audit"><span>2026-07-28 复核</span><p>单位、产率定义与原文定位一致。复核人：贾实验员</p></div></section></div>}

      {toast && <div className="toast"><span>✓</span>{toast}</div>}
    </div>
  );
}
