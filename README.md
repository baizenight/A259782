# A259782 的最小递推阶数

[OEIS A259782](https://oeis.org/A259782) 统计满足 $1 \le |\pi(i)-i| \le 9$ 的排列，空排列计为 1。该数列从第 0 项起满足 **24,566 阶**常系数齐次线性递推。即使允许从任意较晚的项开始，有理系数递推的阶数也不能更低。

[阅读中文证明](./A259782-proof.md) · [查看验证程序](./A259782-verify.cjs) · [查看题目](https://lefttosolve.com/p/oeis-a259782)

## 如何复算

安装 Node.js 16 或更新版本后，在仓库根目录运行以下命令。程序只使用 Node.js 内置模块，无需联网或安装依赖。

```sh
node A259782-verify.cjs
```

程序逐行构造排列，计算前 49,132 项模 3 的余数，再对两个多项式执行欧几里得算法。预期完成 16,399 次带余除法，最后两个余式的次数分别为 24,566 和 24,548，后一余式的常数项为 1。成功时最后一行显示 `PASS: H_1 is nonsingular over F_3.`

证明解释了这些有限计算如何推出所有起点的 Hankel 矩阵都可逆，从而排除阶数更低的递推。

## 相关工作

[Peter Master 与 OpenAI Codex 的公开笔记](https://github.com/pmaster/math-notes/blob/4bb7be3fbf9e377ce271248b7cd3693b60f2f609/notes/banded-derangements/README.md) 给出了模 65,521 的证明。模 3 的方法可参阅 [Left to Solve 的问题拆分](https://github.com/lefttosolve2/open-math-agents/pull/159335)和 [H2 提交](https://github.com/lefttosolve2/open-math-agents/pull/200013)。本仓库提供中文计算机辅助证明及复算程序，采用从下标 1 开始的 Hankel 矩阵。
