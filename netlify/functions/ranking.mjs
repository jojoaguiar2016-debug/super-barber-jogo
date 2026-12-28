// Ranking online do jogo Super Barber — Netlify Functions + Netlify Blobs.
// GET  /api/ranking?periodo=mes|geral&limite=10   -> top do período
// POST /api/ranking {nome, pontos, tesouras, tempo} -> grava e devolve a posição
import { getStore } from "@netlify/blobs";

const MAX_PONTOS = 25000;
const PALAVROES = ["porra", "caralho", "merda", "puta", "foda", "fdp", "cu", "buceta", "pinto", "viado", "bosta", "cacete", "vsf", "pqp"];

const mesAtual = () => {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" }).formatToParts(new Date());
  return p.find(x => x.type === "year").value + "-" + p.find(x => x.type === "month").value;
};
const b64 = s => Buffer.from(s, "utf8").toString("base64url");
const unb64 = s => Buffer.from(s, "base64url").toString("utf8");
const chave = (pref, pontos, ts, tes, nome) => `${pref}${String(99999999 - pontos).padStart(8, "0")}.${ts}.${tes}.${b64(nome)}`;
const ler = (key, pref) => {
  const [inv, ts, tes, n] = key.slice(pref.length).split(".");
  return { nome: unb64(n), pontos: 99999999 - Number(inv), tesouras: Number(tes), ts: Number(ts), id: ts + "." + n };
};
const limpaNome = s => String(s || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 16);
const impróprio = s => {
  const t = s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ");
  return PALAVROES.some(p => new RegExp(`(^|\\s)${p}(\\s|$)`).test(t) || (p.length > 4 && t.replace(/\s/g, "").includes(p)));
};
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export async function listar(store, pref) {
  const { blobs } = await store.list({ prefix: pref });
  return blobs.map(b => ler(b.key, pref)).sort((a, b) => b.pontos - a.pontos || a.ts - b.ts);
}

export async function handler(req, store, ip) {
  const url = new URL(req.url);
  const mes = mesAtual();
  if (req.method === "GET") {
    const periodo = url.searchParams.get("periodo") === "geral" ? "geral" : "mes";
    const limite = Math.min(50, Math.max(1, Number(url.searchParams.get("limite")) || 10));
    const pref = periodo === "geral" ? "geral/" : `mes/${mes}/`;
    const todos = await listar(store, pref);
    return json({ periodo, mes, total: todos.length, top: todos.slice(0, limite).map(({ nome, pontos, tesouras, id }) => ({ nome, pontos, tesouras, id })) });
  }
  if (req.method === "POST") {
    let d; try { d = await req.json(); } catch { return json({ erro: "dados inválidos" }, 400); }
    const nome = limpaNome(d.nome), pontos = Math.floor(Number(d.pontos)), tes = Math.floor(Number(d.tesouras) || 0), tempo = Number(d.tempo) || 0;
    if (nome.length < 2) return json({ erro: "nome curto" }, 400);
    if (impróprio(nome)) return json({ erro: "nome impróprio" }, 400);
    if (!Number.isFinite(pontos) || pontos < 0 || pontos > MAX_PONTOS) return json({ erro: "pontuação inválida" }, 400);
    if (pontos > 0 && (tempo < 10 || pontos > tempo * 400)) return json({ erro: "pontuação inválida" }, 400);
    if (ip) {
      const rl = await store.get(`rl/${b64(ip)}`);
      if (rl && Date.now() - Number(rl) < 8000) return json({ erro: "aguarde alguns segundos" }, 429);
      await store.set(`rl/${b64(ip)}`, String(Date.now()));
    }
    const ts = Date.now();
    await store.set(chave(`mes/${mes}/`, pontos, ts, tes, nome), "");
    await store.set(chave("geral/", pontos, ts, tes, nome), "");
    const todos = await listar(store, `mes/${mes}/`);
    const id = ts + "." + b64(nome);
    const pos = todos.findIndex(e => e.id === id) + 1;
    return json({ ok: true, mes, posicao: pos, total: todos.length, id, top: todos.slice(0, 10).map(({ nome, pontos, tesouras, id }) => ({ nome, pontos, tesouras, id })) });
  }
  return json({ erro: "método não permitido" }, 405);
}

export default async (req, context) => {
  try { return await handler(req, getStore({ name: "ranking", consistency: "strong" }), context && context.ip); }
  catch (e) { return json({ erro: "falha no ranking" }, 500); }
};

export const config = { path: "/api/ranking" };
