import { useState, useEffect } from "react";
import Markdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import katex from "katex";
import { api } from "./types";
import { weeks, formulaFor, sourceUrl, type Unit } from "./curriculum";
import "./study.css";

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

const presets: Record<string, { base: string; model: string }> = {
  OpenAI: { base: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  DeepSeek: { base: "https://api.deepseek.com", model: "" },
  自定义: { base: "", model: "" },
};
// In-memory only. Never serialize credentials into lesson records or storage.
let session = {
  provider: "OpenAI",
  ...presets.OpenAI,
  key: "",
  verified: false,
};
function useModel() {
  const [config, setConfig] = useState(session);
  const { provider, base, model, key, verified } = config;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const enabled = !!(base.trim() && model.trim() && key.trim() && !busy);
  function change(values: Partial<typeof config>) {
    session = { ...config, verified: false, ...values };
    setConfig(session);
    setError("");
  }
  async function send(task: string, prompt: string) {
    if (!enabled) return;
    setBusy(true);
    setError("");
    try {
      if (!/^https:\/\//i.test(base.trim()))
        throw Error("服务地址需以 https:// 开头");
      if (model.includes("://")) throw Error("请将网址填入服务地址");
      const r = await api<{ days: Unit[]; answer: string }>("tutor", {
        task,
        prompt,
        provider,
        model: model.trim(),
        base: base.trim(),
        key: key.trim(),
      });
      if (session === config) change({ verified: true });
      return r;
    } catch (e) {
      if (session === config) change({ verified: false });
      setError(String(e).replace(/^Error: /, ""));
    } finally {
      setBusy(false);
    }
  }
  const panel = (
    <div className="model">
      <details open={!verified}>
        <summary>API 设置 · {verified ? "已连接" : provider}</summary>
        <fieldset disabled={busy}>
          <label>
            服务商
            <select
              value={provider}
              onChange={(e) =>
                change({
                  provider: e.target.value,
                  ...presets[e.target.value],
                  key: "",
                })
              }
            >
              {Object.keys(presets).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            服务地址 · Base URL
            <input
              type="url"
              autoComplete="off"
              spellCheck={false}
              placeholder="https://…/v1"
              value={base}
              onChange={(e) =>
                change({ base: e.target.value, provider: "自定义", key: "" })
              }
            />
          </label>
          <label>
            模型 · Model ID
            <input
              autoComplete="off"
              spellCheck={false}
              placeholder="模型名称"
              value={model}
              onChange={(e) => change({ model: e.target.value })}
            />
          </label>
          <label>
            API Key · 仅本页内存
            <input
              type="password"
              autoComplete="off"
              spellCheck={false}
              placeholder="API Key"
              value={key}
              onChange={(e) => change({ key: e.target.value })}
            />
          </label>
          <div className="row-actions">
            <button
              type="button"
              disabled={!enabled}
              onClick={() => send("test", "OK")}
            >
              测试连接
            </button>
            <button
              type="button"
              disabled={!key}
              onClick={() => change({ key: "" })}
            >
              清除密钥
            </button>
          </div>
        </fieldset>
      </details>
      {busy && <p role="status">请求中…</p>}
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
      <p>96 课 · 未确认草案离开后丢弃</p>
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
  attempt,
  exam,
  selection,
  courseId,
  dayId,
}: {
  context: string;
  attempt: string;
  exam: boolean;
  selection: string;
  courseId: string;
  dayId: string;
}) {
  const ai = useModel();
  const [question, setQuestion] = useState("");
  const [task, setTask] = useState(exam ? "exam" : "hint");
  const [level, setLevel] = useState(
    () => localStorage.getItem("tutor-depth") || "竞赛",
  );
  const [share, setShare] = useState(false);
  useEffect(() => {
    setShare(false);
    setFollow(false);
  }, [context]);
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
  const defaults: Record<string, string> = {
    lesson: "请讲授这个主题。",
    hint: "请只提示下一步。",
    challenge: "请出一道同主题的进阶变式。",
    review: "请检查附上的推导。",
    exam: "请按原题出卷。",
  };
  const questionText = question.trim() || defaults[task] || "";
  const prompt = [
    "教学深度：" + level,
    include && context ? "当前题目与环节：" + context : "",
    share && attempt ? "学生推导：" + attempt : "",
    quote ? selection : "",
    follow && history[0]
      ? "上次提问：" + history[0].question + "\n上次回答：" + history[0].answer
      : "",
    questionText,
  ]
    .filter(Boolean)
    .join("\n\n");
  async function submit() {
    const r = await ai.send(task, prompt);
    if (!r) return;
    const item = {
      question: questionText,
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
      <label className="level">
        授课深度
        <select
          value={level}
          onChange={(e) => {
            setLevel(e.target.value);
            localStorage.setItem("tutor-depth", e.target.value);
          }}
        >
          <option>竞赛</option>
          <option>本科推导</option>
          <option>补先修</option>
        </select>
      </label>
      <select
        aria-label="助教任务"
        value={task}
        onChange={(e) => setTask(e.target.value)}
      >
        {exam ? (
          <option value="exam">闭卷 · 仅出题</option>
        ) : (
          <>
            <option value="hint">只提示下一步</option>
            <option value="lesson">专题精讲</option>
            <option value="challenge">加难 · 出一道变式</option>
          </>
        )}
        {!exam && <option value="ask">概念与推导答疑</option>}
        <option value="review">{exam ? "交卷后批改" : "定位首个错误"}</option>
      </select>
      <textarea
        aria-label="提问"
        rows={4}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder={task === "lesson" ? "授课要求" : "问题或解答"}
      />
      {attempt && (
        <label>
          <input
            type="checkbox"
            checked={share}
            onChange={(e) => setShare(e.target.checked)}
          />
          附上我的推导（{attempt.length} 字符）
        </label>
      )}
      {context && (
        <label>
          <input
            type="checkbox"
            checked={include}
            onChange={(e) => setInclude(e.target.checked)}
          />
          附上当前题目与环节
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
          (!question.trim() &&
            (task === "review"
              ? !share || !attempt.trim()
              : task === "ask" || !include || !context))
        }
        onClick={submit}
      >
        发送给助教 ↗
      </button>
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
