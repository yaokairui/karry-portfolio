import { isIP, SocketAddress } from "node:net";
import { env } from "node:process";

function addressKey(value) {
  const family = isIP(value);
  if (!family) return null;
  if (family === 4) return value;
  const { address } = new SocketAddress({ address: value, family: "ipv6" });
  return address.replace(/^::ffff:(?=\d+\.)/, "");
}

export function proxyHeaders(config = env.TRUSTED_PROXY_IPS || "") {
  const trusted = new Set();
  for (const item of config
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)) {
    const address = addressKey(item);
    if (!address)
      throw new Error("TRUSTED_PROXY_IPS must contain IP addresses.");
    trusted.add(address);
  }
  return (request) => {
    const { headers } = request;
    const peer = addressKey(request.socket.remoteAddress);
    if (!trusted.has(peer)) {
      for (const key of [
        "x-forwarded-for",
        "x-forwarded-host",
        "x-forwarded-port",
        "x-forwarded-proto",
      ])
        delete headers[key];
      return;
    }
    // Walk back only through known proxies, starting at the socket peer.
    let client = peer;
    for (const part of String(headers["x-forwarded-for"] || "")
      .split(",")
      .reverse()) {
      const address = addressKey(part.trim());
      if (!trusted.has(client) || !address) break;
      client = address;
    }
    headers["x-forwarded-for"] = client;
  };
}
