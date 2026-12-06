# bitemporal.dev: Point-in-Time Parquet Catalog MCP & REST API

[![bitemporal.dev MCP connector](https://glama.ai/mcp/connectors/dev.bitemporal/pit-parquet-catalog/badges/score.svg)](https://glama.ai/mcp/connectors/dev.bitemporal/pit-parquet-catalog) [![bitemporal.dev Serverdex Report Card](https://serverdex.io/server/dev-bitemporal-pit-parquet-catalog/report-badge.svg)](https://serverdex.io/server/dev-bitemporal-pit-parquet-catalog) [![bitemporal.dev Serverdex Score](https://serverdex.io/server/dev-bitemporal-pit-parquet-catalog/badge.svg)](https://serverdex.io/server/dev-bitemporal-pit-parquet-catalog/score)

Hosted Streamable-HTTP Model Context Protocol (MCP) server and REST API providing zero-lookahead Point-in-Time `AS OF` queries, SQL aggregations, and byte-range Parquet snapshots across **67 bitemporal datasets** spanning SEC Form 4/13F/8-K/424B5 filings, IBKR short-borrow availability, equity trading halts, OCC position limits, NY Fed repo specials, Nasdaq/NYSE non-compliance feeds, EPA CEMS emissions, state WARN layoff notices, US ISO/RTO interconnection queues and outages (NYISO, ISO-NE, MISO, ERCOT), FDA/EMA/BASG/ANSM drug & device shortages, clinical trials, sanctions lists, and AI/GPU cloud pricing and status feeds.

Every row tracks dual timestamps (`known_time_utc` and `event_time_utc` / `event_period_end_utc`) so backtests, compliance checks, and autonomous research agents only observe facts actually known at a given historical cutoff.

- **Website & Dataset Explorer:** https://bitemporal.dev
- **Full Catalog Directory (67 Datasets):** https://bitemporal.dev/datasets
- **Entity & Ticker Profiles (1,500 Entities):** https://bitemporal.dev/entities
- **Live Upstream Revisions Feed (HTML / JSON / Atom):** https://bitemporal.dev/revisions ([JSON API](https://bitemporal.dev/v1/revisions) | [Atom](https://bitemporal.dev/revisions.xml))
- **Documentation & Shared 20-Column Schema:** https://bitemporal.dev/docs
- **Streamable-HTTP MCP Endpoint:** `https://bitemporal.dev/mcp`
- **MCP Server Card (SEP-1649):** https://bitemporal.dev/.well-known/mcp/server-card.json
- **x402 v2 Machine-Payments Manifest:** https://bitemporal.dev/.well-known/x402.json
- **OpenAPI 3.1.0 Spec:** https://bitemporal.dev/openapi.json
- **LLM Directory Manifest:** https://bitemporal.dev/llms.txt
- **Service Health Check:** https://bitemporal.dev/health
- **Privacy Policy & Terms:** [Privacy Policy](https://bitemporal.dev/privacy) | [Terms of Service](https://bitemporal.dev/terms)
- **Support:** `support@bitemporal.dev`

## Quick Start

Unauthenticated callers can discover all 67 datasets, inspect Arrow schemas and `known_time_utc` bounds, download 100-row sample Parquet files, and run **`preview_pit_rows`** for free (**10 preview calls/day per IP**, capped at **3 latest rows per call**). Pass an optional Stripe Bearer API key (`bt_live_...`) or pay per query with USDC on Base (`eip155:8453`) via x402 v2 for `AS OF` time-travel and SQL aggregations.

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

### Cursor (`.cursor/mcp.json`)

With an optional Bearer API key:

```json
{
  "mcpServers": {
    "bitemporal": {
      "url": "https://bitemporal.dev/mcp",
      "headers": {
        "Authorization": "Bearer bt_live_YOUR_API_KEY"
      }
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "bitemporal": {
      "type": "http",
      "url": "https://bitemporal.dev/mcp"
    }
  }
}
```

### Direct Sample Parquet & x402 REST Access

Mount free 100-row Parquet samples directly in DuckDB:

```sql
INSTALL httpfs; LOAD httpfs;
SELECT * FROM read_parquet('https://bitemporal.dev/v1/sample/state_warn_v1.parquet') LIMIT 10;
```

Or invoke pay-per-query HTTP endpoints with `@x402/fetch` or the Python `x402` client:

- `POST https://bitemporal.dev/v1/pit/slice` ($0.02 USDC / call, up to 1,000 rows, supports `as_of_utc`)
- `POST https://bitemporal.dev/v1/pit/aggregate` ($0.08 USDC / call, COUNT/SUM/AVG/MIN/MAX or up to 25,000 rows)
- `GET/POST https://bitemporal.dev/v1/pit/preview` (Free 3-row live preview, 10 calls/day per IP)

## MCP Tool Reference

| Tool | Cost | Annotations | Arguments |
| --- | --- | --- | --- |
| `list_datasets` | Free (`$0.00`) | `readOnlyHint: true`, `destructiveHint: false` | None - returns all 67 datasets with row counts, `known_at` / `effective_at` bounds, and sample Parquet URLs. |
| `describe_dataset` | Free (`$0.00`) | `readOnlyHint: true`, `destructiveHint: false` | `dataset_id` *(string, required)* - returns Arrow schema columns, temporal bounds, and a 5-row sample preview. |
| `preview_pit_rows` | Free (`$0.00`, 10/day/IP) | `readOnlyHint: true`, `destructiveHint: false` | `dataset_id` *(required)*, `entity_id`, `ticker`, `cik`, `key`, `where_sql`, `filters`, `limit` (`1-3`). Latest-record live preview without `as_of_utc` or aggregations. |
| `query_pit_snapshot` | `$0.02` slice / `$0.08` aggregate USDC | `readOnlyHint: true`, `destructiveHint: false` | `dataset_id` *(required)*, `entity_id`, `ticker`, `cik`, `key`, `as_of_utc`, `where_sql`, `filters`, `group_by`, `aggregation` (`COUNT`/`SUM`/`AVG`/`MIN`/`MAX`), `agg_column`, `limit` (`1-25,000`). |

## Pricing & Authentication

| Access Method | Price | Details |
| --- | --- | --- |
| **Free Discovery & Samples** | `$0` | Full `/v1/catalog`, Arrow schemas, 100-row sample Parquet downloads, and `list_datasets` / `describe_dataset`. |
| **Free Live Preview** | `$0` | `preview_pit_rows` / `/v1/pit/preview`: 10 calls/day per IP, capped at 3 latest rows. |
| **x402 v2 Pay-Per-Query (Base USDC)** | `$0.02` - `$0.08` | Autonomous agent payments via `PAYMENT-SIGNATURE` on Base (`eip155:8453`, USDC `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`). |
| **Single-Dataset Feed** | `$79 / month` | Unlimited authenticated HTTP & MCP queries for one dataset with 10 GiB/day egress ([Pricing](https://bitemporal.dev/pricing)). |
| **Pro Desk Monthly** | `$299 / month` | Monthly access across all 67 Parquet archives, entity joins, and Bearer API bypass ([Subscribe](https://bitemporal.dev/v1/billing/upgrade?tier=foundry_sub)). |
| **Annual Desk Archive** | `$2,490 / year` | Annual access across all 67 Parquet archives, entity joins, and Bearer API bypass ([Subscribe Annual](https://bitemporal.dev/v1/billing/upgrade?tier=pass_all)). |

## Reproducible Notebooks (DuckDB `httpfs` + Colab)

| Notebook | Verticals & Datasets | Launch |
| --- | --- | --- |
| [`01_power_ai_grid_queues_and_gpu_pricing.ipynb`](notebooks/01_power_ai_grid_queues_and_gpu_pricing.ipynb) | MISO generator queues (`us_miso_gi_queue_pit_v1`), GPU cloud spot rates (`gpu_cloud_pricing_pit_v1`), AI token pricing (`ai_vendor_pricing_limits_pit_v1`) | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/bitemporal-dev/bitemporal-docs/blob/main/notebooks/01_power_ai_grid_queues_and_gpu_pricing.ipynb) |
| [`02_short_interest_regsho_and_insider_clusters.ipynb`](notebooks/02_short_interest_regsho_and_insider_clusters.ipynb) | SEC Form 4 clusters (`sec_form4_cluster_v1`), RegSHO (`regsho_threshold_pit_v1`), UK FCA (`uk_fca_short_positions_pit_v1`), France AMF (`fr_amf_short_positions_pit_v1`) | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/bitemporal-dev/bitemporal-docs/blob/main/notebooks/02_short_interest_regsho_and_insider_clusters.ipynb) |
| [`03_biopharma_drug_shortages_and_clinical_trials.ipynb`](notebooks/03_biopharma_drug_shortages_and_clinical_trials.ipynb) | US FDA shortages (`us_fda_drug_shortages_pit_v1`), EU EMA shortages (`eu_ema_shortages_referrals_pit_v1`), ClinicalTrials.gov (`clinical_trials_pit_v1`) | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/bitemporal-dev/bitemporal-docs/blob/main/notebooks/03_biopharma_drug_shortages_and_clinical_trials.ipynb) |

## Runnable Agent Starters (`examples/`)

- [`examples/claude-mcp/`](examples/claude-mcp/README.md) - Claude Code / Claude Desktop / Cursor configs, research prompts, and `mcp_smoke.py` verifying free MCP `initialize`, `tools/list`, `describe_dataset`, and `preview_pit_rows`.
- [`examples/x402-viem-agent/`](examples/x402-viem-agent/README.md) - Node 22 autonomous starter running `$0.00` live previews and `@x402/fetch` + `viem` Base Mainnet USDC (`$0.02` `as_of_utc`) queries.
