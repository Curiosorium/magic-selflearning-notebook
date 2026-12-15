import { useState, useEffect } from "react";
import { MathText, Practice } from "./Study";
import { FirstLesson } from "./FirstLesson";
import data from "./challenges.txt?raw";
import "./seminar.css";

export const tasks = data
  .trim()
  .split("\n")
  .map((line) => {
    const [n, question, h1, h2, test] = line.split("|");
    return { number: Number(n), question, h1, h2, test };
  });
type Day = {
  id: string;
  number: number;
  title: string;
  topics: string;
  assignment: string;
  reading: string;
};
export type Focus = {
  id: string;
  mode: string;
  question: string;
  draft: string;
};
export function coefficients(n: number, p: number) {
  return Array.from(
    { length: n + 1 },
    (_, j) => (j === 0 ? 0 : j ** p) - (j === n ? 0 : (j + 1) ** p),
  );
}
const r = String.raw;
const quiz = [
  {
    q: r`把 $\sum_{k=1}^n k a_{k-1}$ 改为从 $j=0$ 起算，哪一式恒等？`,
    options: [
      r`$\sum_{j=0}^n (j+1)a_j$`,
      r`$\sum_{j=0}^{n-1}(j+1)a_j$`,
      r`$\sum_{j=0}^{n-1}j a_j$`,
    ],
    feedback: [
      "原和只有 n 项。试令 n=1，检查多出的那项。",
      "正确。换了指标，系数和上限也要同步变。",
      "检查 j=0 的系数。原来 k=1 的第一项消失了吗？",
    ],
    answer: 1,
  },
  {
    q: r`设 $w_k=k^2$。展开 $\sum_{k=1}^n w_k(a_k-a_{k-1})$，当 $0<j<n$ 时，$a_j$ 的系数是多少？`,
    options: [r`$2j+1$`, r`$-2j+1$`, r`$-2j-1$`],
    feedback: [
      "试令只有 a₁=1，追踪第二项前的减号。",
      "负贡献来自 k=j+1。你用的是前一个还是后一个权重？",
      "正确。相邻两项共同决定了内部系数。",
    ],
    answer: 2,
  },
];
function Diagnostic({ next }: { next: (mode: string) => void }) {
  const [answers, set] = useState<number[]>([]);
  const done = answers.length === quiz.length;
  const recommended =
    answers[0] !== quiz[0].answer
      ? "推导"
      : answers[1] !== quiz[1].answer
        ? "实验"
        : "挑战";
  return (
    <div>
      {quiz.map(
        (t, i) =>
          i <= answers.length && (
            <div key={i}>
              <h4>
                0{i + 1}　{i ? "追踪内部项" : "移动求和边界"}
              </h4>
              <MathText text={t.q} />
              {t.options.map((option, j) => (
                <button
                  key={j}
                  className="choice"
                  aria-pressed={answers[i] === j}
                  onClick={() => set([...answers.slice(0, i), j])}
                >
                  <MathText text={option} />
                </button>
              ))}
              {answers[i] != null && (
                <div role="status">{t.feedback[answers[i]]}</div>
              )}
            </div>
          ),
      )}
      {done && (
        <button className="dark" onClick={() => next(recommended)}>
          建议进入{recommended} →
        </button>
      )}
    </div>
  );
}
function Lab() {
  const [n, size] = useState(5),
    [p, power] = useState(1),
    [j, index] = useState(2);
  const c = coefficients(n, p);
  return (
    <div>
      <h4>只改变一个样本</h4>
      <MathText
        text={r`对 $S_n=\sum_{k=1}^n w_k(a_k-a_{k-1})$，令 $a_j=1$，其余样本全为零。此时 $S_n$ 恰好等于 $a_j$ 的系数。先预测符号，再点下方任一列。`}
      />
      <label>
        上限 n = {n}
        <input
          type="range"
          min={2}
          max={8}
          value={n}
          onChange={(e) => {
            size(+e.target.value);
            index(Math.min(j, +e.target.value));
          }}
        />
      </label>
      <label>
        权重
        <select value={p} onChange={(e) => power(+e.target.value)}>
          <option value={0}>常数 1</option>
          <option value={1}>k</option>
          <option value={2}>k²</option>
          <option value={3}>k³</option>
        </select>
      </label>
      <div className="coeff">
        {c.map((x, i) => (
          <button key={i} aria-pressed={i === j} onClick={() => index(i)}>
            a<sub>{i}</sub>
            <strong>{x}</strong>
          </button>
        ))}
      </div>
      <MathText
        text={`选中 $a_{${j}}$。正贡献${j === 0 ? "不存在" : "来自 $k=" + j + "$"}，负贡献${j === n ? "不存在" : "来自 $k=" + (j + 1) + "$"}。\n\n$$${j === 0 ? 0 : j ** p}-${j === n ? 0 : (j + 1) ** p}=${c[j]}$$`}
      />
      <p>把权重换成常数，再回到平方。为什么内部项从全部消失变为等差排列？</p>
    </div>
  );
}
function Derivation() {
  return (
    <div>
      <h4>离散分部求和</h4>
      <MathText
        text={r`一串电表读数 $a_0,\ldots,a_n$ 记录累计用量。第 $k$ 段电价为 $w_k$。如果只保留累计读数，能否把账单写成每个读数乘一个系数？

先看三段。展开时暂时别合并同类项。

$$
\begin{aligned}
S_3={}&w_1 a_1-w_1a_0\\
&+w_2 a_2-w_2a_1\\
&+w_3 a_3-w_3a_2.
\end{aligned}
$$

同一个 $a_1$ 在第一段是终点，在第二段是起点。因此它的净系数是 $w_1-w_2$。若电价上涨，把中间读数调高，相当于把一部分用量从贵时段移到便宜时段，账单应当下降。这给出了独立的符号检查。`}
      />
      <details>
        <summary>从三段推到任意 n</summary>
        <MathText
          text={r`拆开两组和。只在第二组令 $j=k-1$，得到

$$
\sum_{k=1}^n w_k a_k
-\sum_{j=0}^{n-1} w_{j+1}a_j .
$$

两个指标区间的交集是 $1,\ldots,n-1$。单独拿出不在交集中的项，得到

$$
\begin{aligned}
S_n={}&w_n a_n-w_1 a_0\\
&-\sum_{j=1}^{n-1}(w_{j+1}-w_j)a_j .
\end{aligned}
$$

这就是一种离散分部求和公式。它把差分从读数转移到权重。$n=1$ 时内部和为空，仍成立。`}
        />
      </details>
      <details>
        <summary>计算数学 · 为什么改写值得做？</summary>
        <MathText
          text={r`若读数误差满足 $|e_j|\le\epsilon$，直接逐段估计得到 $2\epsilon\sum |w_k|$。但同一读数在相邻两段的误差不能任意独立取值。改按读数整理，便能只用端点与权重总变差控制误差。

当 $w_k=1$ 时，直接估计随 $n$ 增长，真实账单却只依赖首末两个读数。这正是误差传播中值得保留的抵消。`}
        />
      </details>
      <details>
        <summary>LaTeX · 多行推导源码</summary>
        <pre>{r`$$
\begin{aligned}
S_n &= \sum_{k=1}^n w_k(a_k-a_{k-1})\\
&= \sum_{k=1}^n w_k a_k
-\sum_{j=0}^{n-1} w_{j+1}a_j
\end{aligned}
$$`}</pre>
      </details>
    </div>
  );
}
const harder = r`对账单 $S_n=\sum_{k=1}^n w_k(a_k-a_{k-1})$，设每个累计读数可独立扰动，$|e_j|\le\epsilon$。对任意实权重，求账单绝对误差的**精确最大值**。证明上界可达，再比较 $w_k=k$ 与 $w_k=(-1)^k$ 两种情形。若所有误差相同，结论怎样改变？`;
const modes = ["诊断", "推导", "实验", "挑战", "迁移", "语法"];
function ProofCheck({ transfer }: { transfer: boolean }) {
  return (
    <details key={String(transfer)}>
      <summary>写完再看 · 证明与易错点</summary>
      <MathText
        text={
          transfer
            ? r`**第一步　分清独立误差与相邻差分。** 取 $n\ge1$，把读数 $a_j$ 换成 $a_j+e_j$，用分部求和得到

$$
\begin{aligned}
\Delta S={}& -w_1e_0 + w_ne_n\\
&+\sum_{j=1}^{n-1}(w_j-w_{j+1})e_j.
\end{aligned}
$$

把这些系数记为 $c_j$。由三角不等式，

$$
|\Delta S|\le\epsilon\sum_{j=0}^{n}|c_j|.
$$

**第二步　证明可达。** 令 $e_j=\epsilon\operatorname{sgn}(c_j)$，系数为零时取零。各个读数可独立扰动，故该选法合法，每个乘积都非负，恰好取等。

**第三步　比较。** 线性权重给出 $1+(n-1)+n=2n$。交替权重给出 $1+2(n-1)+1=2n$。两者的精确最大误差同为 $2n\epsilon$，但逐段粗估分别为 $n(n+1)\epsilon$ 和 $2n\epsilon$。

若所有读数有相同偏移，差分不变，因此误差为零。此时上面的独立选取不再合法。`
            : r`**换元。** 设 $n\ge1$。把 $a_{k-1}$ 所在的和改用 $j=k-1$，则

$$
\begin{aligned}
S_n(w)&=\sum_{j=1}^n w_ja_j
-\sum_{j=0}^{n-1}w_{j+1}a_j\\
&=w_na_n-w_1a_0\\
&\quad+\sum_{j=1}^{n-1}(w_j-w_{j+1})a_j .
\end{aligned}
$$

**代入。** 当 $w_k=k$ 时，内部系数为 $-1$，故
$$
S_n=na_n-\sum_{j=0}^{n-1}a_j.
$$
当 $w_k=k^2$ 时，内部系数为 $-(2j+1)$，故
$$
S_n=n^2a_n-\sum_{j=0}^{n-1}(2j+1)a_j.
$$

**检查。** 若把 $a_0$ 遗漏，取 $n=1$ 就会出错。若内部差分的符号写反，令所有读数相同，原式为零，错误公式通常不为零。`
        }
      />
    </details>
  );
}

export function Seminar({
  day,
  append,
  onFocus,
}: {
  day: Day;
  append?: (s: string) => void;
  onFocus?: (v: Focus) => void;
}) {
  const first = day.number === 1;
  const item = tasks[day.number - 1];
  const choices = first ? modes : ["挑战", "原课", "语法"];
  const key = "seminar-v1:" + day.id;
  const [mode, choose] = useState(() => {
    try {
      const m = localStorage.getItem(key);
      if (m && choices.includes(m)) return m;
    } catch {}
    return first ? "诊断" : "挑战";
  });
  const [draft, write] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem(key + ":work") || "{}") || {};
    } catch {
      return {};
    }
  });
  const [warning, warn] = useState("");
  const [hint, more] = useState(0);
  const [saved, save] = useState(false);
  const transfer = mode === "迁移";
  const challenge = transfer || mode === "挑战";
  const current = transfer
    ? {
        question: harder,
        h1: "把误差写成各个读数误差的线性组合。",
        h2: "每个误差的符号都能独立选择。先估计上界，再让每一项同时取到上界。",
        test: "常权重时估计必须只依赖两个端点。公共偏移应在每个差分中消失。",
      }
    : item;
  const question =
    mode === "诊断"
      ? quiz.map((t) => t.q).join("\n")
      : challenge
        ? current.question
        : first
          ? mode === "实验"
            ? item.question + " 以单个非零样本研究权重变化和边界效应。"
            : mode === "语法"
              ? "有限求和与 LaTeX 基础语法"
              : item.question
          : mode === "语法"
            ? day.reading
            : day.topics;
  const value = draft[mode] || "";
  useEffect(() => {
    onFocus?.({ id: day.id, mode, question, draft: value });
    try {
      localStorage.setItem(key, mode);
      localStorage.setItem(key + ":work", JSON.stringify(draft));
    } catch {
      warn("草稿未写入浏览器，请保存到笔记。");
    }
  }, [mode, draft, day.id, onFocus, key, question, value]);
  function change(m: string) {
    choose(m);
    more(0);
    save(false);
  }
  return (
    <div className="seminar study-kit">
      <nav aria-label="学习方式">
        {choices.map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => change(m)}>
            {m}
          </button>
        ))}
      </nav>
      {mode === "诊断" && (
        <>
          <p>两题定位起点。已熟悉换元可直接进入「挑战」。</p>
          <Diagnostic next={change} />
        </>
      )}
      {mode === "推导" && (
        <>
          <Derivation />
          <button className="dark" onClick={() => change("实验")}>
            检验系数 →
          </button>
        </>
      )}
      {mode === "实验" && (
        <>
          <Lab />
          <button className="dark" onClick={() => change("挑战")}>
            进入证明 →
          </button>
        </>
      )}
      {mode === "语法" &&
        (first ? (
          <FirstLesson storage={day.id} append={append} />
        ) : (
          <>
            <MathText text={day.reading} />
            <Practice
              number={day.number}
              original={false}
              standard={false}
              append={append || ((s) => write({ ...draft, [mode]: value + s }))}
            />
          </>
        ))}
      {mode === "原课" && (
        <>
          <MathText text={day.topics} />
          <h4>LaTeX 写作</h4>
          <MathText text={day.reading} />
          <details>
            <summary>原课作业</summary>
            <MathText text={day.assignment} />
          </details>
        </>
      )}
      {challenge && (
        <>
          <h4>
            {transfer
              ? "误差上界是否可达？"
              : first
                ? "权重改变后，哪些项还会抵消？"
                : "独立推导"}
          </h4>
          <MathText text={question} />
          {hint >= 1 && <p>提示 1　{current.h1}</p>}
          {hint >= 2 && <p>提示 2　{current.h2}</p>}
          {hint < 2 && (
            <button onClick={() => more(hint + 1)}>提示 {hint + 1} / 2</button>
          )}
          <details key={mode}>
            <summary>自检标准</summary>
            {current.test}
          </details>
        </>
      )}
      {(challenge || mode === "原课" || (!first && mode === "语法")) && (
        <>
          <label>
            我的推导 · Markdown / LaTeX
            <textarea
              rows={6}
              maxLength={12000}
              value={value}
              onChange={(e) => {
                save(false);
                write({ ...draft, [mode]: e.target.value });
              }}
            />
          </label>
          {value && <MathText text={value} />}
          {append && (
            <button
              disabled={!value.trim() || saved}
              onClick={() => {
                append(
                  "\n\n### " +
                    day.title +
                    " · " +
                    mode +
                    "\n\n" +
                    question +
                    "\n\n" +
                    value,
                );
                save(true);
              }}
            >
              {saved ? "已追加，请保存笔记" : "追加到笔记"}
            </button>
          )}
          {first && challenge && <ProofCheck transfer={transfer} />}
          {first && challenge && (
            <button
              className="dark"
              onClick={() => change(transfer ? "推导" : "迁移")}
            >
              {transfer ? "回看推导" : "加试 · 误差传播 →"}
            </button>
          )}
        </>
      )}
      {warning && <p role="alert">{warning}</p>}
    </div>
  );
}
