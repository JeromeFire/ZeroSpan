# CCTPV2 跨链桥 V1 问题审查报告

> 日期：2026/06/05
> 审查人：架构师

---

## 问题清单与根因分析

### 问题一：QuotePanel 布局不合理

**现状：** 一行两个字段（grid grid-cols-2），信息密集，不可折叠。

**根因：** `QuotePanel.tsx` 使用 `grid grid-cols-2` 布局，所有信息平铺展示。

**修复方案：**
- 默认折叠状态：仅显示 3 行摘要信息（From→To 对比、预估时间、Gas 费用）
- 点击展开：显示全部信息（兑换比例、价格影响、预计收到、平台免费声明）
- 布局改为一行一个（`space-y` 纵向排列）
- 新增「平台免费提供跨链服务」提示

---

### 问题二：报价不自动刷新

**现状：** 报价获取一次后不会更新，用户无法手动刷新。

**根因：** `useQuote.ts` 使用 React Query 的默认缓存策略（`staleTime: 30_000`），没有自动轮询，也没有暴露 refetch 方法。

**修复方案：**
- `useQuote` 添加 `refetchInterval: 8_000`（8 秒自动刷新）
- BridgeCard 头部添加刷新按钮，调用 `quoteRefetch()`
- 手动刷新时显示旋转动画

---

### 问题三：缺少支付确认弹窗

**现状：** 点击「开始跨链」直接执行，没有二次确认。

**根因：** `handleButtonClick` 直接调用 `handleExecute()`，没有中间确认步骤。

**修复方案：**
- 新增 `ConfirmDialog` 组件
- 弹窗内容：From/To 链和 Token、金额、预计收到、Gas 费用、预估时间
- 确认后才执行 `handleExecute()`

---

### 问题四：按钮样式缺乏科技感

**现状：** 纯色按钮，无动态效果。

**根因：** 使用基础 Tailwind 样式，无动画。

**修复方案：**
- 可点击状态：添加流光（shimmer）动画效果
- 使用 CSS `@keyframes` 实现光束从左到右扫过
- 添加 `box-shadow` 发光效果
- 渐变背景 + 流光 = 科幻风格

---

### 问题五：To Panel 显示不可读金额

**现状：** To Panel 直接展示 `quote.estimatedReceiveDisplay`，但后端返回的 `estimatedReceiveDisplay` 可能是最小单位金额。

**根因：** 后端 QuoteService 的 `estimatedReceiveDisplay` 设置为 `amountDisplay || amount`。如果前端传递的 `amountDisplay` 为空，则回退到 `amount`（最小单位）。

**修复方案：**
- 后端：确保 `estimatedReceiveDisplay` 始终是人类可读格式（带小数点）
- 前端：在展示前用 `formatUnits` 格式化，兜底处理

---

### 问题六：Token 余额展示格式

**现状：** `useTokenBalance` 返回 `balanceFormatted`（4 位小数），但 To Panel 的余额可能未使用此格式。

**根因：** BridgePanel 的 `balance` prop 传入的是 `balanceFormatted`（已格式化），但 To Panel 没有传入 `balance`。

**修复方案：**
- 确保 From 和 To Panel 都传入格式化后的余额
- 余额统一显示精度：4 位小数

---

### 问题七：预估时间来源

**现状：** 预估时间使用硬编码值（EVM 链 900 秒，Solana 1200 秒）。

**根因分析：** Circle CCTPV2 的 Iris API **不提供预估到账时间**。Iris API 仅返回：
- `status: "pending"` — 证明未完成
- `status: "complete"` — 证明已完成
- `attestation: "0x..."` — 证明数据

**结论：** CCTPV2 没有提供具体的预估到账时间 API。当前的硬编码方案是合理的。后续可通过统计历史订单的实际完成时间来动态计算。

**修复方案：**
- V1 保持硬编码（基于 Circle 官方文档的典型时间：EVM 链 ~10-15 分钟）
- 在 UI 中标注「预估」字样，避免用户误解为精确时间
- V2 可基于 `t_bridge_order` 表的历史数据计算动态预估

---

### 问题八：Header 钱包按钮样式

**现状：** 显示链信息 + 链图标 + 地址，两个按钮并排，样式与系统不一致。

**根因：** `ConnectButton.tsx` 使用了 RainbowKit 默认的自定义布局，链切换按钮使用原生灰色边框样式。

**修复方案：**
- 移除链切换按钮（链信息不在 Header 显示）
- 仅保留钱包地址按钮
- 使用系统按钮样式（`bg-primary text-primary-foreground rounded-xl`）
- 地址格式：`0x1234...5678`

---

### 问题九（根因）：后端 Quote 返回结构与前端类型不匹配

**现状：** 前端执行接口报错，多个字段为 undefined。

**根因：** 后端 `QuoteService.getQuote()` 返回的结构与前端 `Quote` 类型定义不一致：

```
后端返回:                          前端期望:
{                                  {
  fromChain: {                       fromChainId: number,
    chainId, name, ...               fromChainName: string,
  },                                 toChainId: number,
  toChain: {                         toChainName: string,
    chainId, name, ...               symbol: string,
  },                                 ...
  fromToken, toToken,              }
  amount, amountDisplay, ...
}
```

**影响范围：**
- `quote.fromChainId` → undefined → 报价请求参数错误
- `quote.fromChainName` → undefined → To Panel 显示异常
- `quote.symbol` → undefined → 金额显示异常
- `quote.steps` 中的 `contractAddress` → 可能正确（后端已修复）

**修复方案（后端）：** 修改 `QuoteService.getQuote()` 返回结构，添加扁平化字段：
```typescript
return {
  fromChainId: fromChain.chainId,
  toChainId: toChain.chainId,
  fromChainName: fromChain.aliasName,
  toChainName: toChain.aliasName,
  symbol: 'USDC',
  // ... 其余字段不变
  fromChain: { ... },  // 保留嵌套结构供详细展示
  toChain: { ... },
};
```

---

## 修复优先级

| 优先级 | 问题 | 影响 |
|--------|------|------|
| **P0** | 问题九：后端 Quote 结构不匹配 | 阻塞报价和执行（根因） |
| **P0** | 问题五：不可读金额 | 用户体验严重受损（关联问题九） |
| **P0** | 问题六：余额格式 | 用户体验受损 |
| **P1** | 问题一：QuotePanel 布局 | 信息展示不清晰 |
| **P1** | 问题二：报价自动刷新 | 报价过时 |
| **P1** | 问题三：支付确认弹窗 | 缺少安全确认 |
| **P1** | 问题八：Header 钱包按钮 | 样式不一致 |
| **P2** | 问题四：按钮流光效果 | 视觉优化 |
| **P2** | 问题七：预估时间来源 | 数据准确性 |

---

## CCTPV2 预估时间调研结论

Circle CCTPV2 的 Iris API 仅提供证明状态查询：

```
GET https://iris-api.circle.com/attestations/{txHash}

响应：
{ "attestation": "0x...", "status": "pending" | "complete" }
```

**不提供预估时间。** Circle 官方文档标注的典型时间：
- 同域（EVM ↔ EVM）：~10-15 分钟
- 跨域（EVM ↔ Solana/Starknet）：~15-30 分钟

**建议：** V1 保持硬编码，V2 基于历史订单数据动态计算。
