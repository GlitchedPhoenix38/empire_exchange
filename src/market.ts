export const firms = [
  {
    name: "Solaris Energy",
    code: "SOL",
    price: 4200,
    good: "wins a rooftop solar contract",
    bad: "reports a panel shortage",
  },
  {
    name: "Nova Robotics",
    code: "NOVA",
    price: 6800,
    good: "ships its first warehouse robots",
    bad: "delays a factory opening",
  },
  {
    name: "FreshCart",
    code: "FRSH",
    price: 2500,
    good: "opens a waterfront store",
    bad: "faces delivery delays",
  },
];
export const targets = [
  "Buy your first share",
  "Sell a share",
  "Install a second monitor",
  "Reach $2,000 net worth",
];
export const rewards = [10000, 15000, 20000, 30000];
export const equipment = 35000;
export function start() {
  return {
    version: 1,
    cash: 100000,
    step: 0,
    upgraded: false,
    tick: 0,
    news: "Aurelia Exchange opens for trading",
    positions: firms.map((f) => ({
      qty: 0,
      basis: 0,
      history: Array.from(
        { length: 24 },
        (_, i) =>
          f.price +
          Math.round(
            (Math.sin(i * 1.3) + Math.cos(i * 0.5)) * 85 + (i - 24) * 14,
          ),
      ).concat(f.price),
    })),
  };
}
export type Game = ReturnType<typeof start>;
export const quote = (g: Game, i: number) => g.positions[i].history.at(-1)!;
export const worth = (g: Game) =>
  g.cash +
  g.positions.reduce((n, p, i) => n + p.qty * quote(g, i), 0) +
  (g.upgraded ? equipment : 0);
const natural = (v: number) => Number.isSafeInteger(v) && v >= 0;
export function restore(raw: string | null): Game {
  if (raw === null) return start();
  const s = JSON.parse(raw);
  if (
    s?.version === 1 &&
    natural(s.cash) &&
    natural(s.tick) &&
    natural(s.step) &&
    s.step <= targets.length &&
    typeof s.upgraded === "boolean" &&
    s.upgraded === s.step >= 3 &&
    typeof s.news === "string" &&
    Array.isArray(s.positions) &&
    s.positions.length === firms.length &&
    s.positions.every(
      (p: Game["positions"][0]) =>
        natural(p?.qty) &&
        natural(p.basis) &&
        (p.qty === 0) === (p.basis === 0) &&
        Array.isArray(p.history) &&
        p.history.length === 25 &&
        p.history.every((v) => natural(v) && v >= 500),
    ) &&
    natural(worth(s))
  )
    return s;
  throw Error("Incompatible save");
}
function reward(g: Game) {
  const amount = rewards[g.step++];
  g.cash += amount;
  return amount;
}
export function trade(g: Game, i: number, qty: number, buy: boolean) {
  const p = g.positions[i];
  if (!p || !natural(qty) || !qty) return null;
  const cost = quote(g, i) * qty;
  if (!natural(cost) || (buy ? cost > g.cash : qty > p.qty)) return null;
  const basis = buy ? cost : Math.round(p.basis * (qty / p.qty));
  p.basis += buy ? basis : -basis;
  p.qty += buy ? qty : -qty;
  g.cash += buy ? -cost : cost;
  const bonus = (buy && g.step === 0) || (!buy && g.step === 1) ? reward(g) : 0;
  return { cost, profit: buy ? 0 : cost - basis, bonus };
}
export function install(g: Game) {
  if (g.step !== 2 || g.upgraded || g.cash < equipment) return false;
  g.cash -= equipment;
  g.upgraded = true;
  reward(g);
  return true;
}
export function advance(g: Game) {
  const i = Math.floor(g.tick / 4) % firms.length;
  const positive = Math.floor(g.tick / 4) % 5 < 3;
  if (g.tick % 4 === 0)
    g.news = firms[i].name + " " + (positive ? firms[i].good : firms[i].bad);
  g.positions.forEach((p, j) => {
    const drift = i === j ? (positive ? 0.012 : -0.012) : 0;
    const next = Math.round(
      quote(g, j) * (1 + drift + (Math.random() - 0.5) * 0.048),
    );
    p.history.push(Math.max(500, Math.min(250000, next)));
    p.history.shift();
  });
  g.cash += g.upgraded ? 1200 : 0;
  g.tick++;
  return g.step === 3 && worth(g) >= 200000 ? reward(g) : 0;
}
