# CCTPV2 跨链桥 V1 开发需求文档

> 版本：v1.0
> 日期：2026/06/05
> 作者：ZeroSpan 架构师

---

## 一、需求概述

基于 Circle CCTPV2 协议实现第一版跨链桥功能。用户可以在支持 CCTPV2 的链之间跨链转移 USDC。本版本不收取任何中间费用，直接通过 CCTPV2 完成跨链。

### 核心流程

```
用户连接钱包 → 选择 From 链/Token → 选择 To 链/Token → 输入金额
    → 获取报价(Quote) → 用户确认
    → Approve USDC → Burn USDC (源链) → 等待 Circle 证明(Attestation) → Mint USDC (目标链)
    → 跨链完成
```

### 支持的链 (21条)

从 `chains_cctp2.json` 中加载，包含：Ethereum, Arbitrum, Base, Optimism, Polygon PoS, Avalanche, Linea, Sonic, Unichain, Plume, World Chain, Ink, HyperEVM, Morph, XDC, Monad, Sei, Codex, Solana, Starknet 等。

### 支持的 Token

本版本仅支持 **USDC**（CCTPV2 原生支持的资产）。每个链上有对应的 USDC 合约地址。

---

## 二、后端需求

### 2.1 新增模块：Bridge Order（跨链订单）

#### 2.1.1 数据库实体：`t_bridge_order`

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | bigint, PK, auto | 订单ID |
| `order_no` | varchar(64), unique | 订单编号（业务编号，如 `BR-20260605-XXXX`） |
| `user_address` | varchar(100) | 用户钱包地址（发起者） |
| `recipient_address` | varchar(100) | 接收者地址（通常同 user_address） |
| `from_chain_id` | int | 源链 ID |
| `from_chain_name` | varchar(100) | 源链名称 |
| `to_chain_id` | int | 目标链 ID |
| `to_chain_name` | varchar(100) | 目标链名称 |
| `from_token_address` | varchar(100) | 源链 USDC 合约地址 |
| `to_token_address` | varchar(100) | 目标链 USDC 合约地址 |
| `symbol` | varchar(50) | 代币符号（固定 USDC） |
| `amount` | decimal(36,18) | 跨链金额（原始精度） |
| `amount_display` | decimal(20,6) | 跨链金额（人类可读） |
| `from_tx_hash` | varchar(100), nullable | 源链交易哈希（burn tx） |
| `to_tx_hash` | varchar(100), nullable | 目标链交易哈希（mint tx） |
| `attestation_hash` | varchar(500), nullable | Circle 证明哈希 |
| `from_domain` | int | 源链 Circle Domain ID |
| `to_domain` | int | 目标链 Circle Domain ID |
| `gas_fee` | varchar(50), nullable | 预估/实际 gas 费用（USD） |
| `exchange_rate` | decimal(20,10), nullable | 兑换比例（V1 为 1:1） |
| `status` | tinyint | 订单状态（见下方枚举） |
| `error_message` | text, nullable | 失败原因 |
| `create_time` | datetime | 创建时间 |
| `update_time` | datetime | 更新时间 |

**订单状态枚举：**

| 值 | 状态 | 说明 |
|----|------|------|
| 0 | `PENDING` | 已创建，等待用户执行 approve |
| 1 | `APPROVED` | USDC 已授权 |
| 2 | `BURNING` | 源链 burn 交易已发送，待确认 |
| 3 | `BURNED` | 源链 burn 已确认，等待 Circle 证明 |
| 4 | `ATTESTING` | 已获取 Circle 证明，正在目标链 mint |
| 5 | `MINTED` | 目标链 mint 已确认 |
| 6 | `COMPLETED` | 跨链完成（mint 确认后自动设置） |
| 9 | `FAILED` | 失败 |

#### 2.1.2 模块结构

```
apps/server/src/modules/bridge/
├── entities/
│   └── bridge-order.entity.ts
├── dto/
│   ├── create-order.dto.ts
│   ├── update-order-status.dto.ts
│   └── query-orders.dto.ts
├── bridge.controller.ts
├── bridge.service.ts
└── bridge.module.ts
```

#### 2.1.3 API 接口清单

##### ① 创建订单（客户端用，需要认证）

```
POST /api/bridge/order
```

**请求体：**
```json
{
  "userAddress": "0x...",
  "recipientAddress": "0x...",
  "fromChainId": 42161,
  "toChainId": 8453,
  "fromTokenAddress": "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
  "toTokenAddress": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  "amount": "1000000000",
  "amountDisplay": "1000.000000"
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "code": 200,
    "data": {
      "orderId": 1,
      "orderNo": "BR-20260605-0001",
      "status": 0
    }
  }
}
```

**说明：**
- 需要 JWT 认证（通过 wallet 签名获取 token 的方式，或简化为 `@Public()` + 传入 wallet address）
- 本版本建议：**暂用 `@Public()` + wallet address 参数**，后续迭代加入 wallet 签名认证

##### ② 更新订单状态（客户端用）

```
PUT /api/bridge/order/:orderNo/status
```

**请求体：**
```json
{
  "status": 2,
  "fromTxHash": "0x..."
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "orderNo": "BR-20260605-0001",
    "status": 2
  }
}
```

##### ③ 订单状态变更事件上报（客户端用）

```
POST /api/bridge/order/:orderNo/event
```

**请求体：**
```json
{
  "event": "burn_sent",
  "txHash": "0x...",
  "attestationHash": "0x..."
}
```

**事件类型：**

| event | 说明 | 携带数据 |
|-------|------|----------|
| `approved` | USDC 授权完成 | - |
| `burn_sent` | burn 交易已发送 | txHash |
| `burn_confirmed` | burn 交易已确认 | txHash |
| `attestation_received` | 收到 Circle 证明 | attestationHash |
| `mint_sent` | mint 交易已发送 | toTxHash |
| `mint_confirmed` | mint 交易已确认 | toTxHash |
| `failed` | 流程失败 | errorMessage |

##### ④ 查询订单列表（客户端用）

```
GET /api/bridge/orders?userAddress=0x...&page=1&pageSize=10&status=6
```

**响应：**
```json
{
  "success": true,
  "data": {
    "code": 200,
    "data": {
      "list": [
        {
          "orderNo": "BR-20260605-0001",
          "userAddress": "0x...",
          "fromChainId": 42161,
          "fromChainName": "Arbitrum",
          "toChainId": 8453,
          "toChainName": "Base",
          "symbol": "USDC",
          "amountDisplay": "1000.000000",
          "fromTxHash": "0x...",
          "toTxHash": "0x...",
          "status": 6,
          "createTime": "2026-06-05T10:00:00Z"
        }
      ],
      "total": 1,
      "current": 1,
      "pageSize": 10
    }
  }
}
```

##### ⑤ 查询订单详情（客户端用）

```
GET /api/bridge/order/:orderNo
```

**响应：** 完整订单实体字段。

##### ⑥ 查询订单列表（管理后台用，JWT 认证）

```
GET /api/bridge/admin/orders?page=1&pageSize=20&status=&userAddress=
```

---

### 2.2 新增服务：CCTPV2 报价服务

#### 2.2.1 报价 API（客户端用）

```
GET /api/client/quote?fromChainId=42161&toChainId=8453&amount=1000000000
```

**参数说明：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `fromChainId` | number | 是 | 源链 ID |
| `toChainId` | number | 是 | 目标链 ID |
| `amount` | string | 是 | 跨链金额（最小单位，如 USDC 6位精度） |

**响应：**
```json
{
  "success": true,
  "data": {
    "code": 200,
    "data": {
      "fromChainId": 42161,
      "toChainId": 8453,
      "fromChainName": "Arbitrum",
      "toChainName": "Base",
      "symbol": "USDC",
      "amount": "1000000000",
      "amountDisplay": "1000.000000",

      "exchangeRate": "1.0000000000",
      "estimatedReceiveAmount": "1000000000",
      "estimatedReceiveDisplay": "1000.000000",

      "estimatedTime": 900,
      "estimatedTimeDisplay": "~15 分钟",

      "gasFeeUsd": "0.85",
      "priceImpact": "0.0000",

      "steps": [
        {
          "step": 1,
          "action": "approve",
          "description": "授权 USDC 给 CCTPV2 合约",
          "contractAddress": "0x28b5a0e9C621a5BadaA536219b3a228C8168cf5d",
          "tokenAddress": "0xaf88d065e77c8cC2239327C5EDb3A432268e5831"
        },
        {
          "step": 2,
          "action": "burn",
          "description": "在源链燃烧 USDC",
          "contractAddress": "0x28b5a0e9C621a5BadaA536219b3a228C8168cf5d",
          "method": "depositForBurn",
          "params": {
            "amount": "1000000000",
            "destinationDomain": 6,
            "mintRecipient": "0x...",
            "burnToken": "0xaf88d065e77c8cC2239327C5EDb3A432268e5831"
          }
        },
        {
          "step": 3,
          "action": "attestation",
          "description": "等待 Circle 证明",
          "estimatedWaitSeconds": 600
        },
        {
          "step": 4,
          "action": "mint",
          "description": "在目标链铸造 USDC",
          "contractAddress": "0x28b5a0e9C621a5BadaA536219b3a228C8168cf5d"
        }
      ],

      "fromToken": {
        "address": "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
        "symbol": "USDC",
        "decimals": 6,
        "icon": "https://..."
      },
      "toToken": {
        "address": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
        "symbol": "USDC",
        "decimals": 6,
        "icon": "https://..."
      }
    }
  }
}
```

#### 2.2.2 报价服务实现逻辑

```typescript
// QuoteService 核心逻辑伪代码

async getQuote(fromChainId, toChainId, amount) {
  // 1. 查询源链和目标链信息（从 t_chain 表）
  const fromChain = await chainService.findById(fromChainId);
  const toChain = await chainService.findById(toChainId);

  // 2. 校验两条链都支持 CCTPV2
  if (!fromChain.cctp2 || !toChain.cctp2) {
    throw new BadRequestException('该链对不支持 CCTPV2 跨链');
  }

  // 3. 查询源链和目标链的 USDC Token 信息
  const fromToken = await tokenService.findByChainAndSymbol(fromChainId, 'USDC');
  const toToken = await tokenService.findByChainAndSymbol(toChainId, 'USDC');

  // 4. 计算兑换比例（V1: USDC → USDC = 1:1）
  const exchangeRate = 1.0;

  // 5. 计算预估接收金额（V1: 无手续费，全额到账）
  const estimatedReceiveAmount = amount;

  // 6. 估算 gas 费用
  //    方案A：调用链上 gas 估算（精确但复杂）
  //    方案B：使用固定估算值 + 链的原生代币价格（推荐 V1 使用）
  const gasFeeUsd = await this.estimateGasFee(fromChainId);

  // 7. 价格影响（V1: USDC 稳定币，无 DEX 路由，固定为 0）
  const priceImpact = '0.0000';

  // 8. 预估跨链时间
  //    CCTPV2 典型时间：EVM 链 ~10-15 分钟
  const estimatedTime = this.getEstimatedTime(fromChainId, toChainId);

  // 9. 构建步骤信息
  const steps = this.buildSteps(fromChain, toChain, fromToken, toToken, amount);

  return { ... };
}
```

#### 2.2.3 Gas 费用估算方案

V1 阶段推荐方案：

```
1. 从数据库读取链的原生代币价格（可从外部 API 获取或硬编码）
2. 估算 burn 交易 gas limit（约 200,000 gas）
3. 估算 mint 交易 gas limit（约 200,000 gas）
4. gasFeeUsd = (burnGas + mintGas) * gasPrice * nativeTokenPrice
```

后续迭代可接入：
- 各链 RPC 的 `eth_gasPrice` + `eth_estimateGas`
- 第三方 gas 价格 API

#### 2.2.4 模块结构

```
apps/server/src/modules/bridge/
├── services/
│   ├── quote.service.ts          ← 报价服务
│   └── cctp2.service.ts          ← CCTPV2 链上交互服务（可选，后续迭代）
├── ...
```

---

### 2.3 新增公共接口（免认证）

在 `PublicController` 中扩展：

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/client/quote` | 获取跨链报价 |
| GET | `/api/client/cctp2/chains` | 获取支持 CCTPV2 的链列表 |
| GET | `/api/client/cctp2/tokens` | 获取 CCTPV2 支持的 Token 列表 |

---

### 2.4 数据库新增表汇总

| 表名 | 说明 |
|------|------|
| `t_bridge_order` | 跨链订单表 |

`app.module.ts` 中需注册 `BridgeModule`，`entities` 数组需加入 `BridgeOrder`。

---

### 2.5 环境变量新增

```env
# CCTPV2 配置
CCTP2_MAX_SLIPPAGE=0.005
CCTP2_DEFAULT_GAS_PRICE_GWEI=30
CCTP2_NATIVE_TOKEN_PRICES={"1":2500,"10":2500,"42161":2500,"8453":2500,"137":0.8,"43114":25}
```

---

## 三、前端需求

### 3.1 读取钱包余额

#### 3.1.1 实现方案

使用 wagmi 的 `useBalance` hook 读取 ERC20 代币余额。

```typescript
// 新增 hooks/useTokenBalance.ts
import { useReadContract } from 'wagmi';
import { erc20Abi } from 'viem';

export function useTokenBalance(tokenAddress: `0x${string}`, chainId: number, userAddress?: `0x${string}`) {
  return useReadContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: userAddress ? [userAddress] : undefined,
    chainId,
    query: {
      enabled: !!userAddress && !!tokenAddress,
      refetchInterval: 15000, // 15秒轮询
    },
  });
}
```

#### 3.1.2 余额显示

- From Panel：显示当前选中 Token 的余额，支持 MAX 按钮
- To Panel：显示目标 Token 余额（只读）
- 余额格式化：根据 token decimals 转换为人类可读格式

#### 3.1.3 需要更新的配置

`wagmi.ts` 需要扩展支持的链（当前仅 5 条）：

```typescript
// 扩展到 CCTPV2 支持的链
import { arbitrum, base, mainnet, optimism, polygon, avalanche, linea } from 'wagmi/chains';
// 注意：wagmi/chains 中可能没有所有链，需要自定义链定义
```

---

### 3.2 链/Token 选择与金额输入

#### 3.2.1 From Panel 改造

**现有组件：** `BridgePanel` → `TokenSelectorButton`

**改造要点：**

1. **ChainSelector** — 选择源链（仅显示支持 CCTPV2 的链）
2. **TokenSelector** — 选择 Token（V1 仅显示 USDC，可硬编码或从 API 过滤）
3. **AmountInput** — 输入跨链金额
4. **余额显示** — 实时读取并显示选中 Token 的余额
5. **MAX 按钮** — 点击填入全部余额

#### 3.2.2 To Panel 改造

1. **ChainSelector** — 选择目标链（排除已选的源链）
2. **TokenSelector** — 自动匹配（V1 固定 USDC）
3. **预估接收金额** — 从 Quote API 获取后显示

#### 3.2.3 交互流程

```
用户操作 → 触发状态更新 → debounce 500ms → 调用 Quote API → 更新报价信息
```

**关键交互：**
- 选择链/Token 后自动触发报价（如果有金额）
- 输入金额后 debounce 触发报价
- From/To 链不同时才显示报价结果
- 金额为空或为 0 时不触发报价

---

### 3.3 报价展示面板

在 BridgeCard 中 From/To Panel 之间新增报价信息区域：

```tsx
{quote && (
  <div className="quote-panel">
    <div>汇率: 1 USDC = {quote.exchangeRate} USDC</div>
    <div>预估时间: {quote.estimatedTimeDisplay}</div>
    <div>网络 Gas: ${quote.gasFeeUsd}</div>
    <div>价格影响: {quote.priceImpact}%</div>
    <div>预计收到: {quote.estimatedReceiveDisplay} USDC</div>
  </div>
)}
```

---

### 3.4 跨链执行面板（核心新增）

#### 3.4.1 执行步骤 UI

展示跨链的 4 个步骤，使用 Stepper 组件：

```
┌─────────────────────────────────────────┐
│  跨链执行中                               │
│                                         │
│  ✅ Step 1: 授权 USDC                    │  (已完成 - 绿色)
│     交易: 0xabc...def                    │
│                                         │
│  🔄 Step 2: 发送跨链交易                   │  (进行中 - 蓝色旋转)
│     等待源链确认...                        │
│                                         │
│  ⏳ Step 3: 等待 Circle 证明              │  (等待中 - 灰色)
│     预计等待 ~10 分钟                      │
│                                         │
│  ⏳ Step 4: 目标链铸造                     │  (等待中 - 灰色)
│                                         │
│  [查看源链交易]  [查看目标链交易]             │
└─────────────────────────────────────────┘
```

#### 3.4.2 执行流程（前端交互）

```
Step 1: Approve
├── 调用 USDC.approve(cctp2Contract, amount)
├── 等待交易确认
├── 上报事件: approved
└── 进入 Step 2

Step 2: Burn (depositForBurn)
├── 调用 CCTPV2MessageTransmitter.depositForBurn(
│     amount,
│     destinationDomain,
│     mintRecipient,
│     burnToken
│   )
├── 等待交易确认
├── 获取 txHash
├── 上报事件: burn_sent → burn_confirmed
└── 进入 Step 3

Step 3: Attestation
├── 轮询 Circle Attestation API
│   GET https://iris-api.circle.com/attestations/{txHash}
├── 收到 attestation
├── 上报事件: attestation_received
└── 进入 Step 4

Step 4: Mint (receiveMessage)
├── 调用 CCTPV2MessageTransmitter.receiveMessage(
│     message,
│     attestation
│   )
├── 等待交易确认
├── 获取 toTxHash
├── 上报事件: mint_sent → mint_confirmed
└── 跨链完成
```

#### 3.4.3 新增 hooks

```
src/hooks/
├── useQuote.ts          ← 获取报价
├── useTokenBalance.ts   ← 读取 ERC20 余额
├── useBridgeExecution.ts ← 跨链执行流程管理
└── useAttestation.ts    ← 轮询 Circle 证明
```

**useQuote.ts**
```typescript
export function useQuote(fromChainId?: number, toChainId?: number, amount?: string) {
  return useQuery({
    queryKey: ['quote', fromChainId, toChainId, amount],
    queryFn: () => api.get(`/api/client/quote?fromChainId=${fromChainId}&toChainId=${toChainId}&amount=${amount}`),
    enabled: !!fromChainId && !!toChainId && !!amount && amount !== '0',
    staleTime: 30_000, // 30秒缓存
  });
}
```

**useBridgeExecution.ts**
```typescript
// 管理整个跨链执行流程的状态机
export function useBridgeExecution(quote, userAddress) {
  // 状态: idle → approving → burning → attesting → minting → completed / failed
  const [step, setStep] = useState<ExecutionStep>('idle');
  const [txHashes, setTxHashes] = useState({ burn: null, mint: null });
  const [error, setError] = useState(null);

  const execute = async () => {
    // 1. 创建订单
    // 2. Approve USDC
    // 3. Burn USDC
    // 4. 轮询 Attestation
    // 5. Mint USDC
    // 6. 更新订单状态
  };

  return { step, txHashes, error, execute, reset };
}
```

**useAttestation.ts**
```typescript
// 轮询 Circle Iris API 获取证明
export function useAttestation(txHash?: string, sourceDomain?: number) {
  return useQuery({
    queryKey: ['attestation', txHash],
    queryFn: () => fetchAttestation(txHash, sourceDomain),
    enabled: !!txHash,
    refetchInterval: (query) => {
      // 如果已获取到证明，停止轮询
      if (query.state.data?.attestation) return false;
      return 10_000; // 每 10 秒轮询
    },
    retry: 60, // 最多重试 60 次（约 10 分钟）
  });
}
```

#### 3.4.4 CCTPV2 合约交互（ABI）

需要引入以下 ABI：

```typescript
// src/abis/cctp2.ts

// ERC20 ABI (approve + balanceOf)
export const ERC20_ABI = [
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function balanceOf(address account) view returns (uint256)',
  'function decimals() view returns (uint8)',
] as const;

// CCTPV2 TokenMessenger ABI
export const TOKEN_MESSENGER_ABI = [
  'function depositForBurn(uint256 amount, uint32 destinationDomain, bytes32 mintRecipient, address burnToken) returns (uint64)',
] as const;

// CCTPV2 MessageTransmitter ABI
export const MESSAGE_TRANSMITTER_ABI = [
  'function receiveMessage(bytes message, bytes attestation) returns (bool)',
] as const;
```

#### 3.4.5 Circle Attestation API

```
// 测试网
GET https://iris-api-sandbox.circle.com/attestations/{transactionHash}

// 主网
GET https://iris-api.circle.com/attestations/{transactionHash}
```

**响应：**
```json
{
  "attestation": "0x...",
  "status": "complete"
}
```

**状态：**
- `pending` — 证明未完成，继续轮询
- `complete` — 证明完成，可执行 mint

---

### 3.5 订单记录页面

新增页面 `/orders`（或 `/history`），展示当前用户的跨链订单列表。

#### 3.5.1 页面组件

```
src/app/orders/
├── page.tsx           ← 订单列表页
└── components/
    ├── OrderList.tsx  ← 订单列表
    ├── OrderCard.tsx  ← 单条订单卡片
    └── OrderDetail.tsx ← 订单详情弹窗
```

#### 3.5.2 订单卡片 UI

```
┌──────────────────────────────────────────────┐
│  BR-20260605-0001           已完成 ✅         │
│                                              │
│  Arbitrum  →  Base                           │
│  1,000.00 USDC  →  1,000.00 USDC             │
│                                              │
│  Gas: $0.85    时间: 12 分钟                  │
│                                              │
│  源链: 0xabc...  目标链: 0xdef...              │
│  2026-06-05 18:30                            │
└──────────────────────────────────────────────┘
```

#### 3.5.3 API 调用

```typescript
// hooks/useOrders.ts
export function useOrders(userAddress?: string, page = 1) {
  return useQuery({
    queryKey: ['orders', userAddress, page],
    queryFn: () => api.get(`/api/bridge/orders?userAddress=${userAddress}&page=${page}&pageSize=10`),
    enabled: !!userAddress,
  });
}
```

---

## 四、新增 npm 依赖

### 4.1 后端 (apps/server)

```json
{
  "@ethersproject/units": "^5.7.0"  // 用于 wei/ether 转换（可选）
}
```

V1 阶段后端主要是数据层和报价计算，不直接与链交互，依赖较少。

### 4.2 前端 (apps/client-web)

```json
{
  "viem": "已有",
  "wagmi": "已有",
  "@tanstack/react-query": "已有"
}
```

前端依赖基本已满足。viem 已包含 ERC20 ABI 和合约交互能力。

---

## 五、文件变更清单

### 5.1 后端新增文件

```
apps/server/src/modules/bridge/
├── entities/
│   └── bridge-order.entity.ts
├── dto/
│   ├── create-order.dto.ts
│   ├── update-order-status.dto.ts
│   └── query-orders.dto.ts
├── bridge.controller.ts
├── bridge.service.ts
├── bridge.module.ts
└── services/
    └── quote.service.ts
```

### 5.2 后端修改文件

| 文件 | 修改内容 |
|------|----------|
| `src/app.module.ts` | 注册 BridgeModule，entities 加入 BridgeOrder |
| `src/modules/public/public.controller.ts` | 新增 quote、cctp2/chains、cctp2/tokens 接口 |
| `src/modules/public/public.module.ts` | 导入 BridgeModule |
| `.env.example` | 新增 CCTP2 相关环境变量 |

### 5.3 前端新增文件

```
apps/client-web/src/
├── hooks/
│   ├── useQuote.ts
│   ├── useTokenBalance.ts
│   ├── useBridgeExecution.ts
│   └── useAttestation.ts
├── abis/
│   ├── cctp2.ts
│   └── erc20.ts
├── lib/
│   ├── cctp2.ts              ← CCTPV2 工具函数
│   └── attestation.ts        ← Circle Attestation API
├── components/bridge/
│   ├── QuotePanel.tsx        ← 报价信息展示
│   ├── ExecutionStepper.tsx  ← 执行步骤展示
│   ├── OrderList.tsx         ← 订单列表
│   └── OrderCard.tsx         ← 订单卡片
├── types/
│   ├── quote.ts
│   └── order.ts
├── app/
│   └── orders/
│       └── page.tsx          ← 订单页面
```

### 5.4 前端修改文件

| 文件 | 修改内容 |
|------|----------|
| `src/config/wagmi.ts` | 扩展支持的链（加入 CCTPV2 链） |
| `src/components/bridge/BridgePanel.tsx` | 集成余额读取、金额输入 |
| `src/components/bridge/BridgeCard.tsx` | 集成报价面板、执行面板 |
| `src/components/bridge/index.ts` | 导出新组件 |
| `src/app/page.tsx` | 集成完整跨链流程 |
| `src/lib/api.ts` | 支持 PUT 方法（更新订单状态） |

---

## 六、开发阶段划分

### Phase 1：后端基础（预计 2 天）

| 任务 | 优先级 | 说明 |
|------|--------|------|
| 创建 BridgeOrder 实体 | P0 | 数据库表定义 |
| 实现 BridgeService | P0 | 订单 CRUD + 状态更新 |
| 实现 BridgeController | P0 | API 接口 |
| 实现 QuoteService | P0 | 报价计算逻辑 |
| 扩展 PublicController | P0 | 公开报价接口 |
| 注册到 AppModule | P0 | 模块注册 + seed 数据 |

### Phase 2：前端余额与报价（预计 2 天）

| 任务 | 优先级 | 说明 |
|------|--------|------|
| 实现 useTokenBalance hook | P0 | 读取 ERC20 余额 |
| 实现 useQuote hook | P0 | 获取报价 |
| 扩展 wagmi 链配置 | P0 | 支持更多链 |
| 改造 BridgePanel | P0 | 集成余额和报价 |
| 新增 QuotePanel 组件 | P0 | 报价信息展示 |
| 集成到 BridgeCard | P0 | 完整 UI 整合 |

### Phase 3：跨链执行（预计 3 天）

| 任务 | 优先级 | 说明 |
|------|--------|------|
| 引入 CCTPV2 ABI | P0 | 合约 ABI 定义 |
| 实现 useBridgeExecution | P0 | 执行状态机 |
| 实现 useAttestation | P0 | Circle 证明轮询 |
| 新增 ExecutionStepper 组件 | P0 | 执行步骤 UI |
| 完成执行流程集成 | P0 | approve → burn → attestation → mint |

### Phase 4：订单管理（预计 1 天）

| 任务 | 优先级 | 说明 |
|------|--------|------|
| 实现 useOrders hook | P1 | 订单列表查询 |
| 新增订单页面 | P1 | /orders 页面 |
| 订单卡片组件 | P1 | 订单展示 |

### Phase 5：测试与优化（预计 2 天）

| 任务 | 优先级 | 说明 |
|------|--------|------|
| 后端单元测试 | P1 | quote 计算、订单状态机 |
| 前端组件测试 | P2 | 关键组件 |
| 集成测试 | P1 | 完整跨链流程（测试网） |
| 错误处理完善 | P0 | 各步骤的错误处理和用户提示 |
| UI 细节优化 | P2 | 加载状态、动画、响应式 |

---

## 七、测试方案

### 7.1 后端测试

#### 7.1.1 QuoteService 单元测试

```typescript
describe('QuoteService', () => {
  it('应返回正确的报价（USDC → USDC 1:1）', ...);
  it('源链不支持 CCTPV2 时应抛出错误', ...);
  it('目标链不支持 CCTPV2 时应抛出错误', ...);
  it('金额为 0 时应抛出错误', ...);
  it('应正确计算 gas 费用估算', ...);
  it('应返回正确的步骤信息', ...);
});
```

#### 7.1.2 BridgeService 单元测试

```typescript
describe('BridgeService', () => {
  it('应正确创建订单', ...);
  it('应生成正确的订单编号', ...);
  it('应正确更新订单状态', ...);
  it('无效状态转换应抛出错误', ...);
  it('应正确查询订单列表（按用户地址）', ...);
  it('应正确分页', ...);
});
```

### 7.2 前端测试

#### 7.2.1 Hook 测试

```typescript
describe('useQuote', () => {
  it('参数不完整时不发起请求', ...);
  it('返回正确的报价数据', ...);
  it('请求失败时返回错误', ...);
});

describe('useTokenBalance', () => {
  it('未连接钱包时不发起请求', ...);
  it('返回正确的余额', ...);
});
```

### 7.3 集成测试（测试网）

使用 Sepolia 测试网进行端到端测试：

1. 在 Sepolia 上获取测试 USDC
2. 从 Sepolia → Arbitrum Sepolia 跨链
3. 验证完整流程：approve → burn → attestation → mint
4. 验证订单状态流转
5. 验证前端 UI 展示

---

## 八、关键决策记录

| 决策 | 选择 | 原因 |
|------|------|------|
| 认证方式 | V1 用 @Public() + walletAddress | 降低首版复杂度，后续加入签名认证 |
| Token 范围 | 仅 USDC | CCTPV2 原生支持，V1 简化 |
| 兑换比例 | 1:1 固定 | USDC 稳定币，无滑点 |
| 手续费 | 不收取 | V1 不收费，直接走 CCTPV2 |
| Gas 估算 | 固定估算值 | V1 简化，后续接入实时 gas |
| Attestation | 轮询方式 | 简单可靠，后续可改为 WebSocket |
| 订单存储 | MySQL | 已有基础设施，无需引入新依赖 |

---

## 九、风险与注意事项

1. **CCTPV2 合约地址**：确保 `t_chain.cctp2` 字段存储的是 `MessageTransmitter` 地址（用于 `receiveMessage`），而 `depositContract` 存储的是 `TokenMessenger` 地址（用于 `depositForBurn`）。需要确认数据中哪个字段对应哪个合约。

2. **Circle Attestation API**：需要申请 API Key 或确认公开访问策略。测试网使用 sandbox API，主网使用 production API。

3. **Gas 费用波动**：不同链的 gas 价格差异大，V1 的固定估算可能导致报价不准确，需要设置合理的误差范围。

4. **交易确认时间**：不同链的出块时间不同（Ethereum ~12s，Arbitrum ~0.25s），影响 burn 确认速度。

5. **钱包连接链切换**：用户需要在执行时切换到正确的源链，前端需要检测并提示切换。

6. **错误恢复**：如果在 burn 后 attestation 失败，需要有重试机制或人工介入流程。

---

## 十、后续迭代方向（V2+）

1. **钱包签名认证**：用 wallet 签名替代 @Public() 认证
2. **多 Token 支持**：通过 DEX 路由实现任意 Token → USDC → 跨链 → USDC → 任意 Token
3. **手续费收取**：平台收取一定比例费用
4. **实时 Gas 估算**：接入各链 RPC 实时查询
5. **WebSocket 推送**：订单状态实时推送
6. **管理后台增强**：订单监控、异常处理、统计报表
7. **跨链聚合**：集成多个跨链协议（LayerZero、Wormhole 等）选择最优路径
