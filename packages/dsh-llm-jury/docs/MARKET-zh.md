# dsh-llm-jury 市场介绍（中文）

## 一句话定位

在本地 `.dsh-vote/votes.json` 中收集多个模型的评审投票，按 `weight × confidence` 自动聚类计票并输出共识等级与异议清单。

## 核心场景

- **多模型投票收集**：通过 `vote_collect` 录入 `{ model, answer, confidence, weight? }`，原子替换落盘，拦截空白问题与空白答案。
- **加权共识与分歧统计**：通过只读工具 `vote_tally` 忽略大小写与空白聚类等价答案，计算胜出项、`agreement`、`disagreement`、异议列表及 `unanimous`/`strong`/`lean`/`split`/`none` 共识等级。

## 明确边界

- 仅对自报数值执行加权算术统计，不构成事实真值校验或权威裁判。
- 不核查答案正确性、不防重复投票、不对模型身份做加密认证。
