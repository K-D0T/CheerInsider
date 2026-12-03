import { P, tx } from '@/lib/palette';

// Original data figures drawn as inline SVG from each article's own numbers.
// Server-rendered, no client JS, no external assets. Every figure also emits a
// visually-hidden table so the values are read by screen readers and are real
// text in the page rather than only pixels.

export interface RangeItem { label: string; lo: number; hi: number; note?: string }
export interface LadderItem { label: string; detail: string; sub?: string }

export type FigureBlock =
  | { type: 'figure'; chart: 'range'; title: string; items: RangeItem[]; unit?: string; caption?: string }
  | { type: 'figure'; chart: 'ladder'; title: string; items: LadderItem[]; caption?: string };

const money = (n: number, unit: string) =>
  unit === '$' ? `$${n.toLocaleString('en-US')}` : `${n.toLocaleString('en-US')}${unit}`;

function niceMax(v: number) {
  const mag = 10 ** Math.floor(Math.log10(v));
  return Math.ceil(v / mag) * mag;
}

function RangeChart({ title, items, unit = '$', caption }: {
  title: string; items: RangeItem[]; unit?: string; caption?: string;
}) {
  const ROW = 38, PAD_T = 34, PAD_B = 28, LABEL_W = 188, W = 760;
  const plotW = W - LABEL_W - 86;
  const H = PAD_T + items.length * ROW + PAD_B;
  const max = niceMax(Math.max(...items.map((i) => i.hi)));
  const x = (v: number) => LABEL_W + (v / max) * plotW;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  const summary = `${title}. ${items.map((i) => `${i.label}: ${money(i.lo, unit)} to ${money(i.hi, unit)}`).join('. ')}.`;

  return (
    <figure style={{ margin: '48px 0', padding: '24px 26px 18px', background: 'var(--p-cream)', border: '1px solid var(--p-line)' }}>
      <figcaption style={{ ...tx.eyebrow, color: 'var(--p-hotDeep)', marginBottom: 18 }}>{title}</figcaption>

      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={summary} style={{ display: 'block', overflow: 'visible' }}>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={x(t)} y1={PAD_T - 12} x2={x(t)} y2={H - PAD_B} stroke={P.line} strokeWidth={1} />
            <text x={x(t)} y={PAD_T - 18} textAnchor="middle" fontFamily={P.body} fontSize={11} fontWeight={600} fill={P.muted}>
              {t === 0 ? '0' : money(t, unit)}
            </text>
          </g>
        ))}

        {items.map((it, i) => {
          const y = PAD_T + i * ROW + ROW / 2;
          const x1 = x(it.lo), x2 = x(it.hi);
          return (
            <g key={it.label}>
              <text x={LABEL_W - 14} y={y + 4} textAnchor="end" fontFamily={P.body} fontSize={13} fontWeight={600} fill={P.ink}>
                {it.label}
              </text>
              <rect x={x1} y={y - 8} width={Math.max(x2 - x1, 3)} height={16} rx={2} fill={P.hot} opacity={0.9} />
              <circle cx={x1} cy={y} r={3.5} fill={P.hotDeep} />
              <circle cx={x2} cy={y} r={3.5} fill={P.hotDeep} />
              <text x={x2 + 12} y={y + 4} fontFamily={P.body} fontSize={11.5} fontWeight={700} fill={P.inkSoft}>
                {money(it.lo, unit)}–{money(it.hi, unit)}
              </text>
            </g>
          );
        })}
      </svg>

      <table className="ci-sr-only">
        <caption>{title}</caption>
        <thead><tr><th scope="col">Item</th><th scope="col">Low</th><th scope="col">High</th></tr></thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.label}><th scope="row">{i.label}</th><td>{money(i.lo, unit)}</td><td>{money(i.hi, unit)}</td></tr>
          ))}
        </tbody>
      </table>

      {caption && (
        <p style={{ margin: '14px 0 0', fontSize: 13, lineHeight: 1.55, color: 'var(--p-muted)' }}>{caption}</p>
      )}
    </figure>
  );
}

function LadderChart({ title, items, caption }: { title: string; items: LadderItem[]; caption?: string }) {
  const summary = `${title}. ${items.map((i) => `${i.label}: ${i.detail}`).join('. ')}.`;

  return (
    <figure style={{ margin: '48px 0', padding: '24px 26px 18px', background: 'var(--p-cream)', border: '1px solid var(--p-line)' }}>
      <figcaption style={{ ...tx.eyebrow, color: 'var(--p-hotDeep)', marginBottom: 20 }}>{title}</figcaption>

      <div role="img" aria-label={summary} style={{ display: 'flex', flexDirection: 'column' }}>
        {items.map((it, i) => {
          const pct = items.length > 1 ? i / (items.length - 1) : 0;
          return (
            <div key={it.label} style={{ display: 'grid', gridTemplateColumns: '84px 1fr', gap: 16, alignItems: 'center', padding: '9px 0', borderTop: i ? '1px solid var(--p-line)' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span aria-hidden style={{ width: 8, height: 8, borderRadius: 99, flexShrink: 0, background: P.hot, opacity: 0.35 + pct * 0.65 }} />
                <span style={{ fontFamily: P.display, fontWeight: 800, fontSize: 16, letterSpacing: '-.02em' }}>{it.label}</span>
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--p-ink)', lineHeight: 1.35 }}>{it.detail}</div>
                {it.sub && <div style={{ fontSize: 12.5, color: 'var(--p-muted)', marginTop: 2, lineHeight: 1.4 }}>{it.sub}</div>}
              </div>
            </div>
          );
        })}
      </div>

      {caption && (
        <p style={{ margin: '16px 0 0', fontSize: 13, lineHeight: 1.55, color: 'var(--p-muted)' }}>{caption}</p>
      )}
    </figure>
  );
}

export function Figure({ block }: { block: FigureBlock }) {
  if (block.chart === 'ladder') {
    return <LadderChart title={block.title} items={block.items} caption={block.caption} />;
  }
  return <RangeChart title={block.title} items={block.items} unit={block.unit} caption={block.caption} />;
}
