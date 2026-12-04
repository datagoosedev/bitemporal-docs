# Claude Code, Claude Desktop & Cursor MCP Quickstart (`bitemporal.dev`)

Connect any MCP client to `https://bitemporal.dev/mcp` (Streamable HTTP) with **zero signup or API key required** for catalog discovery, schema inspection, and free 3-row live previews (`10` calls/day per IP).

## 1. One-Command Client Setup

### Claude Code
```bash
claude mcp add --transport http bitemporal https://bitemporal.dev/mcp
```

### Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "bitemporal": {
      "url": "https://bitemporal.dev/mcp"
    }
  }
}
```

### Cursor (`.cursor/mcp.json`) / VS Code (`.vscode/mcp.json`)
```json
{
  "mcpServers": {
    "bitemporal": {
      "url": "https://bitemporal.dev/mcp"
    }
  }
}
```

*(Optional)* Pass `"headers": { "Authorization": "Bearer bt_live_YOUR_KEY" }` if you hold a commercial pass from `https://bitemporal.dev/pricing`.

## 2. Copy-Paste Research Prompts

- **Zero-lookahead backtest prep:**
  > Use `bitemporal` (`describe_dataset` and `preview_pit_rows`) to inspect `sec_form4_cluster_v1` and explain how `post_1600_et_rollover` prevents leaking after-hours SEC EDGAR filings into same-day closes.
- **Short interest & threshold check:**
  > Use `bitemporal` to check `regsho_threshold_pit_v1` and `uk_fca_short_positions_pit_v1` schemas, then pull 3 live preview rows for recent filings.
- **Power & AI infrastructure check:**
  > Inspect `us_miso_gi_queue_pit_v1` and `gpu_cloud_pricing_pit_v1` via `bitemporal` and summarize their natural key columns and latest observation timestamps.

## 3. Standalone Python Verification Script

Runs `initialize`, `tools/list`, `describe_dataset`, and a free `preview_pit_rows` call (`$0.00` USDC):

```bash
pip install httpx
python mcp_smoke.py
```
