/** Openings of the four screw heads, for a head of radius 33 centred on 0,0. */
export const screwHeads = {
  slot: "M-34-4.5h68v9h-68z",
  cross: "M-4.5-20h9v15.5h15.5v9h-15.5v15.5h-9v-15.5h-15.5v-9h15.5z",
  hex: "M17 0 8.5 14.7h-17L-17 0l8.5-14.7h17z",
  square: "M-12-12h24v24h-24z",
};

/** Four screws; the page hides one more at every break. */
const Screws = () => (
  <svg className="note-break" data-loses viewBox="0 0 318 66" aria-hidden="true">
    {Object.entries(screwHeads).map(([head, opening], i) => (
      <g key={head} transform={`translate(${33 + i * 84} 33) rotate(${[24, 12, 0, 30][i]})`}>
        <circle r="33" />
        <path d={opening} />
      </g>
    ))}
  </svg>
);

/** Features shipped so far, as [x, width]; the page shows more at every break. One is used. */
const shipped = [
  [0, 66],
  [80, 140],
  [234, 66],
  [314, 66],
  [394, 140],
  [548, 66],
];
const Features = () => (
  <svg className="note-break" data-piles viewBox="0 0 614 66" aria-hidden="true">
    {shipped.map(([x, width]) => (
      <g key={x}>
        <rect x={x + 1.5} y="1.5" width={width - 3} height="63" />
      </g>
    ))}
  </svg>
);

/** What `---` draws in each note: a piece of its print. */
export const noteBreaks: Record<string, () => React.JSX.Element> = {
  "dont-know-how-many-screws": Screws,
  "everything-possible-doesnt-mean-everything-right": Features,
};
