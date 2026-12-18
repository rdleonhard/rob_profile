"use client";

import { useEffect, useState } from "react";

const RPC = "https://ethereum-rpc.publicnode.com";

export default function ChainTicker() {
  const [block, setBlock] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    const poll = () => {
      if (document.hidden) return;
      fetch(RPC, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] }),
      })
        .then((response) => response.json())
        .then((result: { result?: string }) => {
          const height = Number.parseInt(result.result ?? "", 16);
          if (alive && Number.isFinite(height)) setBlock(height);
        })
        .catch(() => {});
    };
    poll();
    const id = window.setInterval(poll, 12000);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, []);

  if (block === null) return null;
  return (
    <p className="chain" title="Latest Ethereum mainnet block, read live from a public RPC node">
      <span className="chain-dot" aria-hidden="true" />
      <span className="chain-label">Ethereum mainnet · block </span>
      {block.toLocaleString("en-US")}
    </p>
  );
}
