// Runnable Node 22 starter for autonomous bitemporal.dev agent research.
// - Without EVM_PRIVATE_KEY: runs free discovery + 3-row live preview ($0.00) and inspects the 402 quote.
// - With EVM_PRIVATE_KEY: installs @x402/fetch + @x402/evm + viem and pays $0.02 Base Mainnet USDC for an AS OF slice.

const ORIGIN = "https://bitemporal.dev";
const HEADERS = {
  "Content-Type": "application/json",
  "User-Agent": "bitemporal-x402-agent-example/1.0",
};

function decodeB64Json(b64) {
  return JSON.parse(Buffer.from(b64, "base64").toString("utf-8"));
}

async function main() {
  // 1. Free discovery manifest ($0.00)
  const manifestRes = await fetch(`${ORIGIN}/.well-known/x402.json`, { headers: HEADERS });
  if (!manifestRes.ok) {
    throw new Error(`Discovery failed: HTTP ${manifestRes.status}`);
  }
  const manifest = await manifestRes.json();
  console.log("x402 mode:", manifest.mode, "| networks:", manifest.networks.map((n) => n.network));

  // 2. Free live preview ($0.00, max 3 rows, 10 calls/day per IP)
  const previewRes = await fetch(`${ORIGIN}/v1/pit/preview`, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify({ dataset_id: "sec_form4_cluster_v1", limit: 3 }),
  });
  const preview = await previewRes.json();
  console.log(
    "Free preview count:",
    preview.count,
    "| remaining today:",
    previewRes.headers.get("x-preview-remaining")
  );
  for (const row of preview.records ?? []) {
    console.log(" ", row.pit_primary_ticker, row.lead_accession, "usd=", row.total_buy_usd_30d);
  }

  // 3. Paid point-in-time AS OF slice ($0.02 USDC on Base Mainnet)
  const sliceBody = {
    dataset_id: "sec_form4_cluster_v1",
    ticker: "NVDA",
    as_of_utc: "2026-06-01T00:00:00Z",
    limit: 10,
  };

  const privateKey = process.env.EVM_PRIVATE_KEY?.trim();
  if (!privateKey) {
    const chalRes = await fetch(`${ORIGIN}/v1/pit/slice`, {
      method: "POST",
      headers: HEADERS,
      body: JSON.stringify(sliceBody),
    });
    const reqHeader = chalRes.headers.get("payment-required");
    const challenge = reqHeader ? decodeB64Json(reqHeader) : null;
    const accept = challenge?.accepts?.[0];
    console.log(
      "HTTP",
      chalRes.status,
      "challenge quote:",
      accept
        ? `${accept.maxAmountRequired} atomic (${accept.network}, asset ${accept.asset}, payTo ${accept.payTo})`
        : "none"
    );
    console.log("Set EVM_PRIVATE_KEY=0x... and run `npm install && npm start` to auto-settle $0.02 USDC.");
    return;
  }

  const [{ privateKeyToAccount }, { wrapFetchWithPayment, x402Client }, { registerExactEvmScheme }] =
    await Promise.all([import("viem/accounts"), import("@x402/fetch"), import("@x402/evm")]);

  const signer = privateKeyToAccount(privateKey);
  const client = new x402Client();
  registerExactEvmScheme(client, { signer });
  const fetchWithPay = wrapFetchWithPayment(fetch, client);

  const paidRes = await fetchWithPay(`${ORIGIN}/v1/pit/slice`, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify(sliceBody),
  });
  const receipt = paidRes.headers.get("payment-response");
  if (!paidRes.ok) {
    throw new Error(`Paid slice failed (${paidRes.status}): ${await paidRes.text()}`);
  }
  const paidJson = await paidRes.json();
  console.log("Paid AS OF slice count:", paidJson.count, "| receipt header present:", Boolean(receipt));
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
