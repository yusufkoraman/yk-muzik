import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const ORNEK = `[Kıta 1]
Otogarda sabah oldu yine
Elimde bir çay soğuyor
Annemin sesi telefonda
Bu şehir beni hiç tanımıyor

[Nakarat]
Gurbet dedikleri buymuş
Ne yol biter ne de sıla
Bir mektup yazdım sana anne
Gelmedi cevabı hala

[Kıta 2]
Trenin camında buğu var
Parmağımla köyü çizdim
Bayramda boş kaldı masa
Ben de kendimi özledim

[Nakarat]
Gurbet dedikleri buymuş
Ne yol biter ne de sıla
Bir mektup yazdım sana anne
Gelmedi cevabı hala`;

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

describe("MCP sunucusu", () => {
  it("12 aracı ve 2 prompt'u listeler", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(
      ["ahenk_kontrol", "cliche_kontrol", "duygu_haritasi", "duygu_kontrol", "hece_analiz", "imge_oner", "kafiye_bul", "kafiye_kontrol", "muzik_oner", "soz_denetle", "suno_hazirla", "yapi_sablonu"].sort(),
    );
    const { prompts } = await client.listPrompts();
    expect(prompts.map((p) => p.name).sort()).toEqual(["sarki_yaz", "suno_sound"]);
  });

  it("soz_denetle rapor ve puan döndürür", async () => {
    const r = await cagir("soz_denetle", { soz: ORNEK, tarz: "arabesk", ana_duygu: "gurbet" });
    expect(r.puan).toBeGreaterThanOrEqual(0);
    expect(r.puan).toBeLessThanOrEqual(100);
    expect(r.hece.length).toBe(3); // tekrar eden nakarat bir kez
    console.log(JSON.stringify({ puan: r.puan, bulgular: r.bulgular, duygu: r.duygu, kafiye: r.kafiye }, null, 1));
  });

  it("klişeyi yakalar", async () => {
    const r = await cagir("cliche_kontrol", { soz: "[Kıta 1]\nRuhumun derinliklerinde sen varsın" });
    expect(r.length).toBe(1);
  });

  it("suno_hazirla kanun ve klarnetle stil üretir", async () => {
    const r = await cagir("suno_hazirla", { tarz: "roman", duygu: "coşku", enstrumanlar: ["klarnet", "kanun"], soz: ORNEK });
    expect(r.stil).toContain("clarinet");
    expect(r.stil.length).toBeLessThanOrEqual(400);
    expect(r.stil).toContain("kanun");
    expect(r.uyarilar.join(" ")).toMatch(/kanun/);
    expect(r.sozler).toContain("[Intro: solo Turkish clarinet taksim]");
    expect(r.sozler).toContain("[Chorus]");
    console.log(r.stil + "\n" + r.alternatifler.map((a: {stil:string}) => a.stil).join("\n") + "\n" + r.sozler.slice(0, 300));
  });
});
