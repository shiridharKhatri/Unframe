// Twelve tools, drawn for this page. `steel` and `grip` are filled; the painted outline on the wall is the same shape without a tool in it.
const teeth = (x0, y0, x1, y1, n, depth) => Array.from({ length: n * 2 + 1 }, (_, i) => `L${(x0 + ((x1 - x0) * i) / (n * 2)).toFixed(1)} ${(y0 + ((y1 - y0) * i) / (n * 2) + (i % 2 ? depth : 0)).toFixed(1)}`).join('');
const box = (x, y, w, h, r = 0) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

export const drawings = {
  hammer: { w: 126, steel: ['M14 26h34l8 6h18q16 0 28-16l16 9q-8 30-34 38l-4 13H54l-4-12h-2l-0 0H14q-5 0-5-5V31q0-5 5-5z'], grip: ['M56 76h22l4 60q3 40-1 92q0 8-14 8t-14-8q-4-52-1-92z'] },
  spanner: { w: 92, steel: ['M28 10q-20 12-20 34q0 24 26 34v88q-24 8-24 34a36 36 0 0 0 72 0q0-26-24-34V78q26-10 26-34q0-22-20-34v32l-18 12l-18-12zM46 182a18 18 0 1 1 0 36a18 18 0 1 1 0-36z'], grip: [] },
  saw: { w: 400, steel: [`M112 66L392 92V122${teeth(392, 122, 118, 176, 34, 7)}z`], grip: ['M30 48h74q18 0 20 18l12 106q2 20-18 20H62q-34 0-44-34L6 82q-4-34 24-34zM42 78q-10 0-8 14l10 52q3 16 18 16h28q10 0 9-10l-7-62q-1-10-12-10z'] },
  clamp: { w: 190, steel: ['M22 14h108q26 0 26 26v52h-34V50H56v138h66v-14h34v24q0 26-26 26H22z', box(133, 86, 12, 86)], grip: [box(118, 82, 42, 16, 4), box(106, 196, 66, 14, 7)] },
  level: { w: 430, steel: [`${box(4, 96, 422, 54, 5)}${box(190, 108, 50, 30, 5)}${disc(56, 123, 16)}${disc(374, 123, 16)}`], grip: [box(196, 113, 38, 20, 4), disc(56, 123, 11), disc(374, 123, 11)] },
  drill: { w: 276, steel: ['M176 50h30l16 12v24l-16 12h-30z', 'M222 69h46l6 5l-6 5h-46z'], grip: ['M34 34h122q22 0 22 22v36q0 16-18 16h-52l-10 62h38q6 0 6 6v36q0 6-6 6H38q-6 0-6-6v-36q0-6 6-6h8l10-62q-32 0-32-30V46q0-12 10-12zM112 118l-5 30h12q10 0 10-10v-20z'] },
  jigsaw: { w: 236, steel: [box(18, 160, 204, 16, 3), 'M168 176h16v56l-16-10z'], grip: ['M44 48h92q62 0 70 58l6 54H36q-8-32-2-62zM74 76q-14 0-16 14l-1 16h86q-2-30-28-30z'] },
  spade: { w: 112, steel: ['M12 128h32v-20h24v20h32v50q0 38-44 56q-44-18-44-56z'], grip: ['M24 8h64q8 0 8 8v22q0 10-10 12l-20 6v58H46V56l-20-6q-10-2-10-12V16q0-8 8-8zM34 22v14h44V22z'] },
  rake: { w: 190, steel: [`M8 178h174v14${Array.from({ length: 9 }, (_, i) => `h-7l-3 38h-4l-3-38${i < 8 ? 'h-2.6' : ''}`).join('')}H8z`], grip: ['M85 6h20l-3 178H88z'] },
  axe: { w: 146, steel: ['M52 14h56v50H72q-34 4-54 34q-22-54 34-84z'], grip: ['M78 8h24l2 90q3 50 16 128q-14 10-30 6q-12-76-13-134z'] },
  roller: { w: 210, steel: ['M176 34h22q6 0 6 6v62q0 6-6 6h-84v44h-12v-50q0-6 6-6h84V46h-16z'], grip: [box(8, 10, 170, 60, 9), box(94, 148, 28, 86, 11)] },
  ladder: { w: 150, steel: Array.from({ length: 6 }, (_, i) => box(30 - i * 2, 28 + i * 36, 90 + i * 4, 10)), grip: ['M28 6h16L26 236H8z', 'M106 6h16l20 230h-18z'] },
};

/** `ghost` paints only the outline. The stroke is drawn first and the fill on top, so overlapping parts merge into one shape. */
export default function Drawing({ id, ghost = false }) {
  const { w, steel, grip } = drawings[id];
  const all = [...steel, ...grip];
  return (
    <svg className={ghost ? 'drawing ghost' : 'drawing'} viewBox={`-4 0 ${w + 8} 240`} style={{ '--w': w + 8 }} aria-hidden="true">
      {ghost ? (
        <>{all.map((d, i) => <path key={`s${i}`} className="paint" d={d} fillRule="evenodd" />)}{all.map((d, i) => <path key={`f${i}`} className="wall-colour" d={d} fillRule="evenodd" />)}</>
      ) : (
        <>{steel.map((d, i) => <path key={`s${i}`} className="steel" d={d} fillRule="evenodd" />)}{grip.map((d, i) => <path key={`g${i}`} className="grip" d={d} fillRule="evenodd" />)}</>
      )}
    </svg>
  );
}
