"""Minimal MCP JSON-RPC 2.0 quickstart against https://bitemporal.dev/mcp (no auth needed)."""

from __future__ import annotations

import json
import httpx

MCP_URL = "https://bitemporal.dev/mcp"
HEADERS = {
    "Content-Type": "application/json",
    "User-Agent": "bitemporal-mcp-example/1.0",
}


def rpc(client: httpx.Client, req_id: int, method: str, params: dict[str, object]) -> dict:
    resp = client.post(
        MCP_URL,
        json={"jsonrpc": "2.0", "id": req_id, "method": method, "params": params},
    )
    resp.raise_for_status()
    return dict(resp.json())


def main() -> int:
    with httpx.Client(headers=HEADERS, timeout=20.0) as client:
        init = rpc(client, 1, "initialize", {})
        print("Server:", json.dumps(init["result"]["serverInfo"]))

        tools = rpc(client, 2, "tools/list", {})
        names = [t["name"] for t in tools["result"]["tools"]]
        print("Tools:", names)

        desc = rpc(
            client,
            3,
            "tools/call",
            {"name": "describe_dataset", "arguments": {"dataset_id": "us_miso_gi_queue_pit_v1"}},
        )
        sc_desc = desc["result"]["structuredContent"]
        schema_cols = sc_desc.get("schema") or sc_desc.get("columns") or []
        print(
            "MISO schema cols:",
            len(schema_cols),
            "known_at:",
            sc_desc["known_at_bounds"],
        )

        prev = rpc(
            client,
            4,
            "tools/call",
            {
                "name": "preview_pit_rows",
                "arguments": {
                    "dataset_id": "sec_form4_cluster_v1",
                    "limit": 3,
                },
            },
        )
        sc_prev = prev["result"]["structuredContent"]
        print("Free preview count:", sc_prev["count"], "| truncated:", sc_prev["truncated"])
        for row in sc_prev["records"]:
            print(
                " ",
                row.get("pit_primary_ticker"),
                row.get("lead_accession"),
                "buy_usd=",
                row.get("total_buy_usd_30d"),
                "known=",
                row.get("known_time_utc"),
            )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
