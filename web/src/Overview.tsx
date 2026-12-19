import React from "react";
export function Overview({openMath,openJapanese,openAcademy}:{openMath:()=>void;openJapanese:()=>void;openAcademy:()=>void}) {
 return <main className="dashboard-page">
 <section className="welcome-panel"><div><div className="jp-overline">PERSONAL LEARNING SYSTEM</div><h1>学习工作台</h1><p>数学研究 · 日语学习 · 笔记与计算</p><button className="welcome-action" onClick={openMath}>继续数学学习 <span>→</span></button></div><div className="welcome-geometry" aria-hidden="true"><div className="geometry-ring ring-one"/><div className="geometry-ring ring-two"/><div className="geometry-axis axis-x"/><div className="geometry-axis axis-y"/><span className="geometry-point point-a"/><span className="geometry-point point-b"/><span className="geometry-formula">∑ · ∫ · あ · ア</span></div></section>
 <div className="section-heading"><div><h2>学习空间</h2></div></div><section className="dashboard-grid">
 <button className="dashboard-card featured-card" onClick={openMath}><span className="card-index">01 / MATHEMATICS</span><span className="card-symbol">∑</span><strong>数学研究</strong><span className="card-link">证明、计算与竞赛训练 →</span></button>
 <button className="dashboard-card" onClick={openJapanese}><span className="card-index">02 / JAPANESE</span><span className="card-symbol">あ</span><strong>日本語</strong><span className="card-link">从日语输入法开始 →</span></button>
 <button className="dashboard-card" onClick={openAcademy}><span className="card-index">03 / ACADEMY</span><span className="card-symbol">▤</span><strong>课程学院</strong><span className="card-link">管理课程与学习计划 →</span></button></section>
 <div className="section-heading lower-heading"><div><h2>统一学习工具</h2></div></div><section className="dashboard-grid">
 <button className="dashboard-card" onClick={openMath}><span className="card-index">04 / NOTEBOOK</span><span className="card-symbol">✎</span><strong>Markdown 笔记</strong><span className="card-link">本地文件与公式编辑 →</span></button>
 <button className="dashboard-card" onClick={openMath}><span className="card-index">05 / AI TUTOR</span><span className="card-symbol">⌘</span><strong>AI 助教</strong><span className="card-link">讲解、追问与作业反馈 →</span></button>
 <button className="dashboard-card" onClick={openJapanese}><span className="card-index">06 / REVIEW</span><span className="card-symbol">↻</span><strong>复习与练习</strong><span className="card-link">回顾输入与知识错误 →</span></button></section></main>;
}
