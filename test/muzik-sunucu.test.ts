import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

let client: Client;
beforeAll(async () => {
  client = new Client({ name: "test", version: "0.0.0" });
  await client.connect(new StdioClientTransport({ command: "node", args: ["dist/server.js"] }));
});
afterAll(async () => client?.close());

const cagir = async (name: string, args: Record<string, unknown>) => {
  const r = await client.callTool({ name, arguments: args });
  return JSON.parse((r.content as { text: string }[])[0].text);
};

describe("muzik_oner aracı", () => {
  it("listede var ve öneri döndürür", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name)).toContain("muzik_oner");
    const r = await cagir("muzik_oner", { duygu: "ayrılık", yore: "Kırşehir" });
    expect(r.oneriler[0].tur).toBe("bozlak");
  });
  it("suno_hazirla halk_turu ile tarzsız çalışır", async () => {
    const r = await cagir("suno_hazirla", { halk_turu: "ağır zeybek" });
    expect(r.stil).toMatch(/9\/4/);
    expect(r.halkMuzigi.tur).toBe("ağır zeybek");
  });
});
