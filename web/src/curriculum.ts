export const sourceUrl =
  "https://yau-contest.com/uploads/allfiles/exam/SyllabusonComputationalandAppliedMathematics.pdf";
export type Unit = {
  title: string;
  topics: string;
  reading: string;
  assignment: string;
};

// Each row gives two ideas, a worked question and a checkable experiment.
const strands = [
  [
    "基础 · 有限和",
    "下标与求和",
    "等差数列配对",
    "把 1 到 5 首尾配对，中间的 3 怎么处理？",
    "用 sum(range(1, 101)) 与配对公式交叉验证。",
  ],
  [
    "基础 · 局部近似",
    "导数与切线",
    "Taylor 余项",
    "用一次展开估计 exp(0.1)，界定余项。",
    "让步长从 0.1 连续减半，记录误差比。",
  ],
  [
    "基础 · 向量空间",
    "内积与投影",
    "矩阵范数",
    "将 (2,1) 投影到 (1,1) 张成的直线。",
    "验证残差正交，再将基向量乘 3。",
  ],
  [
    "插值与逼近",
    "Lagrange 插值",
    "Newton 差商",
    "用节点 0,1,2 和值 1,2,5 求二次多项式。",
    "两种表示分别代入 1.5 并核对节点值。",
  ],
  [
    "分段与有理逼近",
    "三次样条",
    "有理函数逼近",
    "三个节点的自然样条需要多少条件？",
    "比较 1/(1+x²) 在 [-1,1] 的二次 Taylor 近似和原有理式。",
  ],
  [
    "最小二乘",
    "正规方程",
    "QR 分解",
    "给 (0,1),(1,2),(2,2) 拟合直线。",
    "计算残差与设计矩阵两列的内积，扰动末点重算。",
  ],
  [
    "周期逼近",
    "三角插值与逼近",
    "快速傅里叶变换 FFT",
    "列出 4 个等距点上 cos(x) 的离散傅里叶系数。",
    "对长度 8 的序列比较直接变换与奇偶分解的结果。",
  ],
  [
    "非线性方程",
    "二分法与误差界",
    "不动点收敛",
    "用 [1,2] 夹逼 √2，何时区间宽度小于 0.001？",
    "比较 x↦(x+2/x)/2 和 x↦2/x 的迭代轨迹。",
  ],
  [
    "求根与方程组",
    "Newton 法与多项式根",
    "方程组与拟 Newton 法",
    "分别求 x²−2 与 (x−1)² 的根并比较收敛阶。",
    "对 (x²+y−3,x+y²−3) 从 (1,1) 做一步 Newton，检查残差。",
  ],
  [
    "线性系统",
    "消元与主元",
    "条件数与奇异值分解",
    "求 diag(1,0.001) 的二范数条件数。",
    "沿两个奇异方向分别扰动右端项，比较解的变化。",
  ],
  [
    "稀疏迭代",
    "Jacobi 与 Gauss–Seidel",
    "共轭梯度与 Krylov 子空间",
    "推导对角为 2、副对角为 −1 的三阶矩阵的 Jacobi 迭代矩阵。",
    "取右端全 1，零初值，比较三种方法三步后的残差。",
  ],
  [
    "特征值",
    "幂法与反幂法",
    "QR 迭代与稀疏 Lanczos 法",
    "在 diag(3,2) 上分析幂法的分量比。",
    "换用与主特征向量正交的初值，解释失败原因。",
  ],
  [
    "常微分方程",
    "单步法与 Runge–Kutta",
    "线性多步法",
    "为 y′=−y, y(0)=1 写出 Euler 和二阶 Adams–Bashforth 格式。",
    "用精确值起步，对比两法在 t=1 的误差阶。",
  ],
  [
    "稳定性与刚性",
    "一致性、零稳定与收敛",
    "绝对稳定域与长期行为",
    "推导显式 Euler 对 y′=λy 的放大因子。",
    "取 λ=−100，步长 0.01 与 0.03，比较显式和隐式法。",
  ],
  [
    "偏微分方程",
    "热方程有限差分",
    "稳定、精度与 Lax 等价定理",
    "对一维热方程的显式中心差分推导 Fourier 放大因子。",
    "零边界取交替符号初值，比较扩散数 0.4 和 0.6。",
  ],
  [
    "空间离散",
    "有限元弱形式",
    "谱方法",
    "对 −u″=1、两端零值，在单位区间推导弱形式。",
    "比较单个帽函数与首个正弦模态的近似解，核对中点值。",
  ],
  [
    "建模与模拟",
    "尺度分析与无量纲化",
    "定性与定量分析",
    "将 logistic 增长方程无量纲化，判定平衡点稳定性。",
    "改变增长率，测量从容量 10% 到 90% 所需时间。",
  ],
  [
    "渐近分析",
    "渐近展开与主导平衡",
    "边界层与匹配",
    "分析 εy′+y=1, y(0)=0 的内外尺度。",
    "取 ε=0.1,0.01，分别按 t 与 t/ε 比较精确解。",
  ],
  [
    "振荡与随机模拟",
    "驻相法",
    "Monte Carlo 与方差",
    "用变量代换分析区间 [-1,1] 上 cos(λx²) 的驻点尺度。",
    "均匀采样估计 0 到 1 上 x² 的积分，多次重复比较标准差。",
  ],
  [
    "线性规划",
    "可行域与单纯形法",
    "对偶与内点法",
    "在 x+y≤3, x≤2, x,y≥0 下最大化 2x+y。",
    "枚举顶点验证最优值，并为各约束写对数障碍项。",
  ],
  [
    "非线性规划",
    "Newton 方向与线搜索",
    "罚函数法",
    "最小化 x²+y²，约束 x+y=1，写出二次罚函数。",
    "用罚参数 1,10,100 比较约束残差与 Hessian 条件数。",
  ],
  [
    "优化与延拓",
    "同伦法",
    "不动点法与动态规划",
    "用同伦连接 x−1 与 x²−2，跟踪正根。",
    "构造两阶段最短路，用 Bellman 递推与枚举核对。",
  ],
  [
    "综合复习 · 数值计算",
    "插值与矩阵扰动",
    "非线性收敛与 ODE 稳定",
    "比较等距节点插值和最小二乘对测量噪声的反应。",
    "限时 60 分钟，重做第 4、9、14 周各一道题，按假设、推导、验证订正。",
  ],
  [
    "综合复习 · 应用分析",
    "PDE 与尺度分析",
    "随机模拟与规划",
    "为一维热传导模型无量纲化并选择稳定步长。",
    "限时 90 分钟，重做第 15、19、21 周题目，隔天脱稿复述。",
  ],
];

const tex = [
  ["上下标与求和", String.raw`\sum_{k=1}^{4} k^2`],
  ["分式与根号", String.raw`\frac{1}{\sqrt{1+x}}`],
  ["矩阵与换行", String.raw`\begin{pmatrix}1&2\\3&4\end{pmatrix}`],
  ["连乘与条件", String.raw`\prod_{j\ne i}\frac{x-x_j}{x_i-x_j}`],
  ["分段函数", String.raw`\begin{cases}x&x\ge0\\-x&x<0\end{cases}`],
  ["范数与转置", String.raw`\lVert A^T r\rVert_2`],
  ["复指数", String.raw`e^{-2\pi i k/N}`],
  ["极限", String.raw`\lim_{n\to\infty}x_n`],
  ["多行对齐", String.raw`\begin{aligned}f(x)&=x^2-2\\f'(x)&=2x\end{aligned}`],
  ["希腊字母", String.raw`\kappa_2=\sigma_1/\sigma_n`],
  ["集合", String.raw`\{x\in\mathbb R^n:Ax=b\}`],
  ["算子", String.raw`\operatorname{diag}(3,2)`],
  ["微分", String.raw`\frac{\mathrm d y}{\mathrm d t}`],
  ["绝对值", String.raw`\left|1+h\lambda\right|<1`],
  ["偏导数", String.raw`\partial_t u=\partial_{xx}u`],
  ["积分与间距", String.raw`\int_0^1 u'v'\,\mathrm dx`],
  ["比例与近似", String.raw`T\propto r^{-1}`],
  ["渐近符号", String.raw`f(x)=\mathcal O(x^2)`],
  ["期望", String.raw`\mathbb E[X^2]`],
  ["带条件的极值", String.raw`\max_{x\ge0}c^Tx`],
  ["梯度", String.raw`\nabla^2 f(x)`],
  ["推理符号", String.raw`A\implies B\iff C`],
  ["标注推导", String.raw`\underbrace{Ax-b}_{r}`],
  ["结论排版", String.raw`\boxed{\Delta t\le h^2/2}`],
];
export const weeks = strands.map(([name, a, b, problem, lab], i) => {
  const [syntax, formula] = tex[i];
  const days: Unit[] = [
    {
      title: a,
      topics:
        i === 0
          ? String.raw`从 $1^2+2^2+3^2+4^2$ 开始。四项都在做同一件事，把当前整数平方。用 $k$ 代表这个整数，把加法缩写成 $\sum_{k=1}^{4}k^2$。下方指定起点，上方指定终点，两端都算。逐项代入得到 $1+4+9+16=30$。

换成 $\sum_{j=1}^{4}j^2$，只有名字变了。如果从 2 开始，就少了第一项。`
          : `先复述「${a}」的定义、适用条件和一个反例。围绕下面的问题写出已知量与目标量。\n\n${problem}`,
      reading:
        i === 0
          ? "先读上面的算例。英文 sum 表示和，index 表示下标。"
          : `检索词 · ${a}。读定义和首个例题，圈出必要假设。`,
      assignment:
        i === 0
          ? String.raw`展开 $\sum_{k=2}^5 k^2$ 并求值。再将 $2+4+6+8$ 写为求和式。`
          : problem,
    },
    {
      title: "LaTeX · " + syntax,
      topics: `在公式框中仿写 $${formula}$。\n\n源码\n\n\`${formula}\`\n\n反斜杠引出命令，花括号把若干字符组成一组。_ 表示下标，^ 表示上标。笔记中用一对美元符号包住行内公式，独立公式用两对。`,
      reading: "对照源码与排版，逐个替换变量，观察作用范围。",
      assignment:
        "不看示例复写公式，并用本周问题写一段带公式的 Markdown 解答。",
    },
    {
      title: b,
      topics: `从「${a}」过渡到「${b}」。先写出关键等式，逐行说明使用的条件，再用小规模算例验证。`,
      reading: `检索词 · ${b}。记录一个容易遗漏的条件。`,
      assignment: `为「${b}」构造最小算例，给出两步推导，说明它与「${a}」的联系。用本周实验检验你的预测。`,
    },
    {
      title: "实验与复盘 · " + name,
      topics: lab,
      reading: "对照本周笔记，先预测结果，再用 Python 或手算验证。",
      assignment:
        "提交参数、结果表、误差来源和一条待证明的猜想。合上笔记重做本周最难的一步。",
    },
  ];
  return { name, days };
});
export const formulaFor = (n: number) =>
  tex[Math.floor((n - 1) / 4)]?.[1] || "";
