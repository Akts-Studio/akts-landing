// Keep this list on the room. Retries, reconnects and host changes must not
// reroll the next island. Use catalogue indices for rewards and saved progress.
export function voyage(maps, start, pick) {
  const route = [start];
  const choose = (predicate) => {
    const pool = maps
      .map((_, i) => i)
      .filter((i) => !route.includes(i) && predicate(maps[i]));
    if (!pool.length) throw new Error("Empty island pool");
    const kind = (m) => m.trial || (m.gates ? "gates" : m.items[0]?.kind);
    const different = pool.filter((i) =>
      route.every((j) => kind(maps[j]) !== kind(maps[i])),
    );
    const candidates = different.length ? different : pool;
    const fresh = candidates.filter((i) =>
      route.every((j) => maps[i].theme !== maps[j].theme),
    );
    const options = fresh.length ? fresh : candidates;
    route.push(options[pick(options.length)]);
  };
  choose((m) => !m.foe && !m.trial && !m.gates && !m.water);
  choose(
    (m) =>
      !m.foe &&
      ["sum", "secret", "pairs", "compass", "gears", "tide"].includes(m.trial),
  );
  choose(
    (m) =>
      m.gates ||
      ["crane", "migration", "loom", "flight", "clock", "delivery"].includes(
        m.trial,
      ),
  );
  choose((m) => m.foe?.boss);
  return route;
}
export function nextIsland(room, level, count) {
  if (level === -1) return room.start;
  if (room.route) {
    const at = room.route.indexOf(level);
    return at < 0 ? count : (room.route[at + 1] ?? count);
  }
  return room.tour ? level + 1 : count;
}
export function chapter(room, level, maps) {
  const pos = room?.route ? room.route.indexOf(level) + 1 : level + 1;
  return (
    pos + "/" + (room?.route?.length ?? maps.length) + " · " + maps[level].name
  );
}
export function stars(room, level, maps) {
  return room.route?.at(-1) === level ||
    maps[level].trial === "crane" ||
    maps[level].trial === "loom" ||
    maps[level].trial === "flight"
    ? 250
    : 100;
}
