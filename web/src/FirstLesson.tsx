import React, { useState, useEffect } from "react";
import katex from "katex";
import "./lesson.css";

const steps = [
  {
    title: "让文字变成公式",
    target: "$k^2$",
    seed: "k^2",
    why: "在 Markdown 笔记中，普通文字和数学式可以写在同一行。用两个英文美元符号圈住数学部分，每边一个。",
    action: "在 k^2 前后各加一个 $。看右上角的 2 发生了什么。",
    hint: "使用英文输入法。不要把美元符号写在指数和底数之间。",
  },
  {
    title: "把两位数放到右上角",
    target: "$k^{12}$",
    seed: "$k^12$",
    why: "^ 读作脱字符，后面默认只取一个符号。现在只有 1 在右上角，2 还留在基线上。花括号把多个字符分成一组，括号本身不印出来。",
    action: "用 { 和 } 把 12 作为一个整体，写出 k 的十二次方。",
    hint: "先写 ^，紧跟左花括号，再写 12 和右花括号。",
  },
  {
    title: "下标与指数",
    target: "$a_{10}^2$",
    seed: "$a_1^2$",
    why: "_ 把内容放在右下角。a 的下标 10 指数列中的第十项，右上角的 2 表示把这一项平方。它和第 100 项含义不同。",
    action: "把第一项的平方改成第十项的平方，保留指数。",
    hint: "将 _1 换成 _{10}。上下标分别作用在 a 上。",
  },
  {
    title: "读懂求和号",
    target: String.raw`$\sum_{k=1}^{4} k^2$`,
    seed: String.raw`$\sum_{k=1}^{3} k^2$`,
    why: "反斜杠引出命令。\\sum 表示连加，下面的 k=1 给起点，上面的 3 给终点，右边的 k² 决定每次加什么。指标 k 每次加 1，两个端点都算。",
    action: "将上限从 3 改成 4。对照下方展开式，看看多了哪一项。",
    hint: "改求和号上方的数字，保留右侧的平方。",
  },
  {
    title: "换个编号，保留同一串数",
    target: String.raw`$\sum_{j=0}^{2}(j+3)^2$`,
    seed: String.raw`$\sum_{j=0}^{2}j^2$`,
    why: "例题是 3² + 4² + 5²。旧编号 k 从 3 到 5。令 j=k−3，新编号就从 0 到 2。反过来 k=j+3，所以换编号时也要改通项。",
    action: "只改求和号右侧，使 j=0 时第一项仍是 3²。",
    hint: "给 j 加 3 后再平方。必须用圆括号包住整个和，花括号只负责排版分组。",
  },
];
const strip = (s: string) => s.replace(/\s/g, "").replace(/\{([0-9])\}/g, "$1");
export function matchStep(i: number, s: string) {
  const clean = strip(s);
  return (
    clean === strip(steps[i].target) || (i === 2 && clean === "$a^2_{10}$")
  );
}
function Formula({ value, block = false }: { value: string; block?: boolean }) {
  try {
    const html = katex.renderToString(value, {
      trust: false,
      throwOnError: true,
      maxExpand: 300,
      maxSize: 6,
      displayMode: block,
    });
    return (
      <span className="rendered" dangerouslySetInnerHTML={{ __html: html }} />
    );
  } catch {
    return <small>语法错误 · 检查命令、花括号和上下标</small>;
  }
}
function Preview({ value }: { value: string }) {
  const v = value.trim();
  if (!v.includes("$")) return <code>{v || "…"}</code>;
  if (!/^\$[^$]+\$$/.test(v)) return <small>行内公式两端各需要一个 $</small>;
  return <Formula value={v.slice(1, -1)} />;
}
function Expansion({ value }: { value: string }) {
  const m = strip(value).match(/^\$\\sum_\{k=1\}\^([1-9])k\^2\$$/);
  if (!m) return null;
  const terms = Array.from({ length: +m[1] }, (_, i) => i + 1);
  return (
    <div className="expansion">
      {terms.map((t) => t + "²").join(" + ")} ={" "}
      {terms.reduce((n, t) => n + t * t, 0)}
    </div>
  );
}
const blank = () => ({
  step: 0,
  values: steps.map((s) => s.seed),
  answers: Array<string>(8).fill(""),
});
function restore(key: string) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    if (
      Number.isInteger(v?.step) &&
      v.step >= 0 &&
      v.step <= steps.length &&
      v.values?.length === steps.length &&
      v.answers?.length === 8 &&
      [...v.values, ...v.answers].every((x) => typeof x === "string")
    )
      return v as ReturnType<typeof blank>;
  } catch {}
  return blank();
}
export function checkWork(a: string[]) {
  const f = strip(a[6]);
  return [
    a[0].trim().length > 0,
    ...["3", "11", "5", "25", "7"].map((n, i) => a[i + 1].trim() === n),
    [
      String.raw`$\sum_{j=0}^4(2j+3)$`,
      String.raw`$\sum_{j=0}^4(2(j+2)-1)$`,
    ].includes(f.replaceAll("\\left", "").replaceAll("\\right", "")),
    a[7].trim().length > 0,
  ];
}
export function FirstLesson({
  storage,
  append,
}: {
  storage: string;
  append?: (text: string) => void;
}) {
  const key = "yau-001-v1-" + storage;
  const [data, set] = useState(() => restore(key));
  const [checked, check] = useState(false);
  const [hint, show] = useState(false);
  const [warning, warn] = useState(false);
  const [copied, copy] = useState(false);
  const [showCode, reveal] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      warn(true);
    }
  }, [data, key]);
  const { step: i, values, answers: a } = data;
  const s = steps[i],
    v = values[i],
    ok = !!s && matchStep(i, v);
  function go(step: number) {
    set({ ...data, step });
    check(false);
    show(false);
    reveal(false);
    copy(false);
  }
  const results = checkWork(a);
  const labels = [
    "A · 用自己的话解释上下限与通项",
    "首项",
    "末项",
    "项数",
    "总和",
    "range(2, ?) 的右端点",
    "从 j=0 起的求和式（含美元符号）",
    "解释 Python 右端点为何这样填",
  ];
  const tips = [
    "先说哪些值会变化。",
    "把 k=2 代入。",
    "把 k=6 代入。",
    "两端都计入。",
    "把每一项列出来再加一次。",
    "range 不会取到停止值。",
    "用 j=k−2 换元，给整个通项加圆括号，使用展开后的整数系数。",
    "最后一次循环的 k 是多少？",
  ];
  const notes = [
    "## Day 001 · 有限求和与下标",
    ...steps.map((x, n) => x.title + "　" + values[n]),
    "### Assignment",
    ...labels.map((x, n) => x + "　" + a[n]),
  ].join("\n\n");
  return (
    <div className="first-lesson">
      <div className="lesson-progress">
        <span>{i === 5 ? "Assignment" : "语法与例题"}</span>
        <span>{i + 1} / 6</span>
      </div>
      <progress value={i + 1} max="6" />
      {warning && <p>浏览器未允许保存草稿，请导出笔记。</p>}
      {s ? (
        <>
          <h4>{s.title}</h4>
          <p>{s.why}</p>
          {i === 4 && (
            <table>
              <thead>
                <tr>
                  <th>新编号 j</th>
                  <th>原编号 k</th>
                  <th>原项</th>
                </tr>
              </thead>
              <tbody>
                {[0, 1, 2].map((j) => (
                  <tr key={j}>
                    <td>{j}</td>
                    <td>{j + 3}</td>
                    <td>{j + 3}²</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p>
            <b>动手试试</b>　{s.action}
          </p>
          <label>
            Markdown 源码
            <input
              aria-label="本步源码"
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              maxLength={180}
              value={v}
              onChange={(e) => {
                const values = [...data.values];
                values[i] = e.target.value;
                set({ ...data, values });
                check(false);
              }}
            />
          </label>
          <div className="compare">
            <div>
              <small>你的预览</small>
              <Preview value={v} />
            </div>
            <div>
              <small>目标</small>
              <Preview value={s.target} />
            </div>
          </div>
          {i === 3 && <Expansion value={v} />}
          <div className="lesson-actions">
            <button onClick={() => show(!hint)}>提示</button>
            <button onClick={() => reveal(!showCode)}>对照源码</button>
            <button
              onClick={() => {
                const values = [...data.values];
                values[i] = s.seed;
                set({ ...data, values });
                check(false);
              }}
            >
              重试
            </button>
          </div>
          {hint && <p>{s.hint}</p>}
          {showCode && <pre>{s.target}</pre>}
          <p role="status">
            {ok
              ? [
                  "正确。美元符号进入数学模式，^ 把 2 放到了右上角。",
                  "正确。现在指数是完整的 12。",
                  "正确。下标指定第几项，指数表示做几次方。",
                  "正确。新增 4²，原来的 14 变成 30。",
                  "正确。首项 9，末项 25，共 3 项，总和 50。",
                ][i]
              : checked
                ? "还没匹配目标写法。" + s.hint
                : ""}
          </p>
        </>
      ) : (
        <>
          <h4>从第二项开始加</h4>
          <p>先独立展开，再换元，最后用 Python 核对。</p>
          <div className="problem">
            <Formula block value={String.raw`\sum_{k=2}^{6}(2k-1)`} />
          </div>
          {labels.map((label, n) => (
            <div key={n}>
              {n === 1 && <h5>B · 计算与验证</h5>}
              {n === 5 && (
                <pre>
                  {"total = 0\nfor k in range(2, " +
                    (a[5] || "?") +
                    "):\n    total += 2*k - 1\nprint(total)"}
                </pre>
              )}
              {n === 6 && <h5>C · LaTeX 写作</h5>}
              <label>
                {label}
                <input
                  value={a[n]}
                  maxLength={300}
                  autoComplete="off"
                  onChange={(e) => {
                    const answers = [...a];
                    answers[n] = e.target.value;
                    set({ ...data, answers });
                    check(false);
                    copy(false);
                  }}
                />
              </label>
              {n === 6 && <Preview value={a[n]} />}
              {checked && (
                <small>
                  {results[n]
                    ? n === 0 || n === 7
                      ? "已记录 · 文字需自行复核"
                      : "✓ 正确"
                    : tips[n]}
                </small>
              )}
            </div>
          ))}
          <p role="status">
            {checked &&
              (results.every(Boolean)
                ? "数值与指定公式写法通过。请实际运行循环并复核文字说明。"
                : "请按各项提示检查。")}
          </p>
          <div className="lesson-actions">
            <button
              onClick={() => {
                if (append) {
                  append("\n\n" + notes + "\n");
                  copy(true);
                } else {
                  const url = URL.createObjectURL(
                    new Blob([notes], { type: "text/markdown" }),
                  );
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = "Day001.md";
                  link.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                }
              }}
            >
              {append
                ? copied
                  ? "已追加，请保存"
                  : "追加到笔记"
                : "导出 Day001.md"}
            </button>
          </div>
        </>
      )}
      <div className="lesson-actions bottom">
        <button disabled={!i} onClick={() => go(i - 1)}>
          上一步
        </button>
        <button
          className="advance"
          onClick={() => (s && ok ? go(i + 1) : check(true))}
        >
          {!s
            ? "检查作业"
            : ok
              ? i === 4
                ? "进入作业"
                : "下一步"
              : "检查写法"}
        </button>
      </div>
    </div>
  );
}
