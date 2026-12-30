type Point = [number, number];

const pipes = [
  { x: 250, width: 70, top: 330, bottom: 560 },
  { x: 470, width: 70, top: 520, bottom: 720 },
  { x: 680, width: 70, top: 250, bottom: 430 },
];

/** Small seeded generator, so every build draws the same run. */
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};

/**
 * A miniature of the game: each agent aims at its own height per pipe and
 * flaps whenever it drops below it. A flight ends at the first pipe it hits.
 */
export const simulateFlights = (agents = 90) => {
  const random = seeded(7);
  const lost: { points: string; end: Point }[] = [];
  const through: { points: string; end: Point }[] = [];

  for (let agent = 0; agent < agents; agent += 1) {
    const aims = pipes.map(({ top, bottom }) => (top + bottom) / 2 + 25 + (random() - 0.5) * 620);
    const lift = 11 + random() * 3;
    let y = 480 + (random() - 0.5) * 40;
    let speed = 0;
    const path: Point[] = [];
    let crashed = false;

    for (let x = 0; x <= 800 && !crashed; x += 4) {
      const next = pipes.findIndex((pipe) => x < pipe.x + pipe.width);
      const aim = aims[next === -1 ? pipes.length - 1 : next];
      if (y > aim && speed > -4) speed = -lift;
      speed = Math.min(speed + 1.1, 15);
      y += speed;
      path.push([x, Math.round(y)]);
      crashed =
        y < 0 ||
        y > 1000 ||
        pipes.some(
          (pipe) => x >= pipe.x && x <= pipe.x + pipe.width && (y < pipe.top || y > pipe.bottom),
        );
    }

    (crashed ? lost : through).push({ points: path.join(" "), end: path[path.length - 1] });
  }

  if (!through.length) throw new Error("No agent finished the run: adjust the simulation.");
  return {
    pipes,
    flights: [...lost, ...through.slice(1)],
    winner: through[0],
    finished: through.length,
  };
};
