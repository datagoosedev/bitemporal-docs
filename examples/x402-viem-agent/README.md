# Autonomous `x402` + `viem` Agent Starter (`bitemporal.dev`)

This starter demonstrates the two-step autonomous research loop on **Node 22+**:
1. Inspects `https://bitemporal.dev/.well-known/x402.json` and calls `POST /v1/pit/preview` (`$0.00`, 3 latest rows, up to 10/day per IP).
2. Requests an `AS OF` historical slice from `POST /v1/pit/slice` (`$0.02` USDC on Base Mainnet `eip155:8453`).

## Free Verification Mode (No Wallet Needed)

Runs Step 1 and decodes the live `HTTP 402` `PAYMENT-REQUIRED` quote without spending USDC:

```bash
node agent.mjs
```

## Paid Autonomous Settlement Mode (Base Mainnet USDC)

```bash
npm install
EVM_PRIVATE_KEY=0xYOUR_BASE_WALLET_PRIVATE_KEY npm start
```
