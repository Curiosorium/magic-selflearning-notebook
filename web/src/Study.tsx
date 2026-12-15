import { useState, useEffect } from "react";
import Markdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import katex from "katex";
import { api } from "./types";
import { weeks, formulaFor, sourceUrl, type Unit } from "./curriculum";
import "./study.css";

type Provider = { id: string; host: string; ready: boolean; model: string };
export function MathText({ text }: { text: string }) {
  return (
    <div className="lecture">
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { maxExpand: 500, maxSize: 10 }]]}
        skipHtml
        disallowedElements={["img"]}
      >
        {text}
      </Markdown>
    </div>
  );
}

function useModel() {
  const [rows, setRows] = useState<Provider[]>([]);
  const [provider, setProvider] = useState("");
  const [model, setModel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [verified, verify] = useState(false);
  useEffect(() => {
    api<Provider[]>("tutor/providers")
      .then((list) => {
        setRows(list);
        const first = list.find((x) => x.ready) || list[0];
        if (first) {
          setProvider(first.id);
          setModel(first.model);
        }
      })
      .catch((e) => setError(String(e)));
  }, []);
  const current = rows.find((x) => x.id === provider);
  const enabled = current?.ready && model.trim() && !busy;
  async function send(task: string, prompt: string) {
    setBusy(true);
    setError("");
    try {
      const r = await api<{ days: Unit[]; answer: string }>("tutor", {
        task,
        prompt,
        provider,
        model,
      });
      verify(true);
      return r;
    } catch (e) {
      setError(String(e));
      verify(false);
    } finally {
      setBusy(false);
    }
  }
  const panel = (
    <div className="model">
      <div className="study-controls">
        <select
          aria-label="服务商"
          disabled={busy}
          value={provider}
          onChange={(e) => {
            setProvider(e.target.value);
            setModel(rows.find((x) => x.id === e.target.value)?.model || "");
            verify(false);
          }}
        >
          {rows.map((row) => (
            <option key={row.id} value={row.id}>
              {row.id} · {row.ready ? "已配置" : "未配置"}
            </option>
          ))}
        </select>
        <input
          aria-label="模型 ID"
          placeholder="模型 ID"
          disabled={busy}
          value={model}
          onChange={(e) => {
            setModel(e.target.value);
            verify(false);
          }}
        />
        <button
          type="button"
          disabled={!enabled}
          onClick={() => send("test", "OK")}
        >
          {verified ? "已连接" : "测试连接"}
        </button>
      </div>
      <small>{current?.host} · 每次请求（含测试）可能计费</small>
      {!current?.ready && (
        <details>
          <summary>如何在本机接入密钥？</summary>停止服务，在仓库目录运行 bash
          scripts/study.sh。按提示在终端输入密钥，输入时不显示字符。请勿粘贴到网页。详见
          README。
        </details>
      )}
      {busy && <p role="status">正在等待模型回复…</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
  return { panel, send, enabled, busy, model, provider };
}

export function Planner({ start }: { start: (id: string) => void }) {
  const [level, setLevel] = useState("会基础 Python，从求和符号和 LaTeX 入门");
  const [hours, setHours] = useState(10);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState(weeks);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const ai = useModel();
  const week = draft[index];
  const prompt = JSON.stringify({
    基础: level,
    每周小时: hours,
    主题: weeks[index],
  });
  async function accept() {
    setSaving(true);
    try {
      const saved = await api<{ id: string }>("academy/courses", {
        title: "应用与计算数学 × LaTeX · 第一轮",
        kind: "competition",
        weekly_hours: String(hours),
        days_per_week: "4",
        current_level: level,
        goal: "备考丘成桐大学生数学竞赛，能独立推导、数值验证并用 LaTeX 写出解答。",
        overview:
          sourceUrl +
          "\n\n2026 官网所列大纲。基础、LaTeX 和复习为自拟训练。\n\n" +
          draft.map((w, i) => i + 1 + ". " + w.name).join("\n"),
        days: draft.flatMap((w) => w.days),
      });
      start(saved.id);
    } catch (e) {
      setSaving(false);
      setError(String(e));
    }
  }
  return (
    <details className="study-kit planner">
      <summary>丘成桐竞赛 × LaTeX　·　预览 24 周学习计划</summary>
      <p>
        依据{" "}
        <a target="_blank" rel="noreferrer" href={sourceUrl}>
          2026 官网所列应用与计算数学大纲 ↗
        </a>
        。2027、2028 年范围待核对。基础、排版和复习为建议训练。
      </p>
      <label>
        学习基础
        <input
          value={level}
          maxLength={500}
          onChange={(e) => setLevel(e.target.value)}
        />
      </label>
      <div className="study-controls">
        <label>
          每周小时
          <input
            type="number"
            min="1"
            max="60"
            value={hours}
            onChange={(e) => setHours(+e.target.value)}
          />
        </label>
        <label>
          每周四课 · 每课约 {Math.round(hours * 15)} 分钟
          <select
            disabled={ai.busy}
            value={index}
            onChange={(e) => setIndex(+e.target.value)}
          >
            {draft.map((w, i) => (
              <option key={i} value={i}>
                第 {i + 1} 周 · {w.name}
                {w !== weeks[i] ? " · AI 草案" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>
      {week.days.map((d, i) => (
        <details key={i}>
          <summary>
            {index * 4 + i + 1}　{d.title}
          </summary>
          <MathText text={[d.topics, d.reading, d.assignment].join("\n\n")} />
        </details>
      ))}
      <details>
        <summary>可选 · 让 AI 细化本周</summary>
        {ai.panel}
        <details>
          <summary>发送前查看基础、课时与本周原计划</summary>
          <pre>{prompt}</pre>
        </details>
        <button
          disabled={!ai.enabled || saving}
          onClick={async () => {
            const r = await ai.send("plan", prompt);
            if (r)
              setDraft(
                draft.map((w, i) => (i === index ? { ...w, days: r.days } : w)),
              );
          }}
        >
          生成本周草案
        </button>
      </details>
      {week !== weeks[index] && (
        <button
          onClick={() =>
            setDraft(draft.map((w, i) => (i === index ? weeks[i] : w)))
          }
        >
          恢复本周原稿
        </button>
      )}
      <p>
        请逐周核对 AI 草案。确认后创建独立课程，共 96
        课。离开页面会丢弃未确认草案。
      </p>
      <button
        className="primary"
        disabled={ai.busy || saving || hours < 1 || hours > 60}
        onClick={accept}
      >
        确认计划并开始第一课 →
      </button>
      {error && <p role="alert">{error}</p>}
    </details>
  );
}

export function Practice({
  number,
  append,
  standard,
  original,
}: {
  original: boolean;
  number: number;
  append: (s: string) => void;
  standard: boolean;
}) {
  const [value, setValue] = useState(standard ? formulaFor(number) : "");
  let html = "",
    message = "";
  try {
    html = katex.renderToString(value, {
      displayMode: true,
      throwOnError: true,
      trust: false,
      maxSize: 10,
      maxExpand: 500,
    });
  } catch (e) {
    message = String(e);
  }
  return (
    <details className="study-kit" open={standard}>
      <summary>LaTeX 练习 · 即时预览</summary>
      <textarea
        aria-label="公式源码"
        value={value}
        placeholder="只输入公式，无需美元符号"
        onChange={(e) => setValue(e.target.value)}
      />
      {message ? (
        <p role="alert">{message}</p>
      ) : (
        <div className="lecture" dangerouslySetInnerHTML={{ __html: html }} />
      )}
      <button
        disabled={!!message || !value.trim()}
        onClick={() => append("\n\n$$\n" + value + "\n$$\n")}
      >
        追加到左侧笔记
      </button>
      {standard && original && number === 1 && (
        <details>
          <summary>做完再看 · 自检</summary>
          <MathText
            text={String.raw`$4+9+16+25=54$。偶数和可写为 $\sum_{k=1}^4 2k=20$。`}
          />
        </details>
      )}
    </details>
  );
}

type Entry = {
  answer: string;
  question: string;
  model: string;
  provider: string;
  time: string;
  task: string;
};
export function Tutor({
  context,
  selection,
  courseId,
  dayId,
}: {
  context: string;
  selection: string;
  courseId: string;
  dayId: string;
}) {
  const ai = useModel();
  const [question, setQuestion] = useState("");
  const [task, setTask] = useState("lesson");
  const [include, setInclude] = useState(true);
  const [quote, setQuote] = useState(false);
  useEffect(() => setQuote(false), [selection]);
  const [history, setHistory] = useState<Entry[]>([]);
  const [warning, setWarning] = useState("");
  const [follow, setFollow] = useState(false);
  const path = "tutor/history?course=" + courseId + "&day=" + dayId;
  useEffect(() => {
    if (dayId)
      api<Entry[]>(path)
        .then(setHistory)
        .catch((e) => setWarning(String(e)));
  }, [path, dayId]);
  const prompt = [
    include ? context : "",
    quote ? selection : "",
    follow ? history[0]?.answer : "",
    question.trim() || (task === "lesson" ? "请开始讲课。" : ""),
  ]
    .filter(Boolean)
    .join("\n\n");
  async function submit() {
    const r = await ai.send(task, prompt);
    if (!r) return;
    const item = {
      question: question || "请开始讲课。",
      answer: r.answer,
      task,
      model: ai.model,
      provider: ai.provider,
      time: new Date().toISOString(),
    };
    setHistory((prev) => [item, ...prev]);
    if (dayId)
      try {
        await api("tutor/history", { courseId, dayId, ...item });
      } catch {
        setWarning("本次回答未保存，请复制到笔记。");
      }
  }
  return (
    <div className="study-kit tutor">
      {ai.panel}
      <select
        aria-label="助教任务"
        value={task}
        onChange={(e) => setTask(e.target.value)}
      >
        <option value="lesson">讲授本课</option>
        <option value="ask">概念与推导答疑</option>
        <option value="review">检查我的解答</option>
      </select>
      <textarea
        aria-label="提问"
        rows={4}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder={
          task === "lesson"
            ? "可补充要求，例如从零解释每个符号"
            : "输入问题或你的解题过程"
        }
      />
      {context && (
        <label>
          <input
            type="checkbox"
            checked={include}
            onChange={(e) => setInclude(e.target.checked)}
          />
          附上基础与本课内容
        </label>
      )}
      {selection && (
        <label>
          <input
            type="checkbox"
            checked={quote}
            onChange={(e) => setQuote(e.target.checked)}
          />
          附上教材选区
        </label>
      )}
      {!!history.length && (
        <label>
          <input
            type="checkbox"
            checked={follow}
            onChange={(e) => setFollow(e.target.checked)}
          />
          附上最近一次回答
        </label>
      )}
      <details>
        <summary>检查将发送的文本</summary>
        <pre>{prompt}</pre>
      </details>
      <button
        className="primary"
        disabled={
          !ai.enabled ||
          (!question.trim() && (task !== "lesson" || !include || !context))
        }
        onClick={submit}
      >
        发送给助教 ↗
      </button>
      <p>
        {dayId ? "问答按学习日保存在本地。" : "未选学习日，问答仅本次显示。"}
        请核对 AI 推导。
      </p>
      {warning && <p role="alert">{warning}</p>}
      {history.map((h, i) => (
        <details key={h.time} open={i === 0}>
          <summary>
            {h.question} · {h.model}
          </summary>
          <MathText text={h.answer} />
        </details>
      ))}
    </div>
  );
}
