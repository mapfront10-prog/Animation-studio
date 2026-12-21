// Quality gate for Map Front films: the machine-checkable parts of RULEBOOK.md section 10.
// Called by validate.mjs; exits 1 on errors.
export function run(film) {
  const errors = [], warns = [];
  const E = (id, m) => errors.push(`${id}: ${m}`), W = (id, m) => warns.push(`${id}: ${m}`);
  const EMO = ['curious', 'skeptical', 'alarmed', 'laughing', 'calm', 'serious', 'warm'];
  const BANNED = [/\bnot (just |only |because )?[^.,;]{1,40}[,;]? but\b/i, /\bit'?s not [^.]{1,40}, it'?s\b/i, /\b(delve|testament|tapestry|pivotal|showcase|underscore[sd]?|landscape of|realm|unleash|game.changer)\b/i];
  const scenes = film.scenes;
  if (scenes[0]?.t_start === undefined) E('film', 'no timings: run timing.mjs first');
  if (!scenes[0]?.shots?.length) E(scenes[0]?.id ?? 'film', 'the first line needs a shot');
  const shotStarts = [];
  let stamps = 0;
  scenes.forEach((s, i) => {
    if (!s.speaker) E(s.id, 'line has no speaker');
    if (!EMO.includes(s.emotion)) E(s.id, `emotion "${s.emotion}" is not one of ${EMO.join(', ')}`);
    if (i && Math.abs(s.t_start - scenes[i - 1].t_end) > 0.02) E(s.id, 'gap or overlap with previous line');
    for (const re of BANNED) if (re.test(s.vo)) E(s.id, `banned phrasing: ${s.vo.match(re)[0]}`);
    for (const sent of s.vo.split(/(?<=[.!?])\s+/)) {
      const n = sent.split(/\s+/).filter(Boolean).length;
      if (n > 22) W(s.id, `sentence of ${n} words (keep under ~20)`);
    }
    for (const sh of s.shots ?? []) {
      shotStarts.push(s.t_start + (sh.at ?? 0));
      const cast = (sh.cast ?? []).filter((m) => m.who !== 'scout' && !m.crowd);
      if (cast.length > 3) E(s.id, `${cast.length} characters in one shot (max 3)`);
      const labels = (sh.items ?? []).filter((it) => it.kind === 'label');
      labels.sort((a, b) => (a.at ?? 0) - (b.at ?? 0)).forEach((a, j) => {
        const b = labels[j + 1];
        if (b && (a.until === undefined || a.until > (b.at ?? 0))) W(s.id, 'two labels on screen at once (give the first one "until")');
      });
      stamps += (sh.items ?? []).filter((it) => it.kind === 'stamp').length;
      if ((sh.at ?? 0) > s.t_end - s.t_start - 0.3) W(s.id, `shot at ${sh.at}s starts after the line ends`);
    }
  });
  if (stamps > 1) E('film', `${stamps} stamps (max 1 per video)`);
  const end = scenes.at(-1).t_end;
  shotStarts.sort((a, b) => a - b).push(end);
  for (let i = 1; i < shotStarts.length; i++) {
    const g = shotStarts[i] - shotStarts[i - 1];
    if (g > 6.5) {
      const s = scenes.find((q) => q.t_end > shotStarts[i - 1] + 0.01);
      W(s?.id ?? 'film', `${g.toFixed(1)} s on one picture at ${shotStarts[i - 1].toFixed(0)} s (rule: a new picture every 3-6 s)`);
    }
  }
  // the audience proxy (Kael) at least once a minute
  const proxy = film.proxy ?? 'kael';
  const pT = scenes.filter((s) => s.speaker === proxy).map((s) => s.t_start);
  [0, ...pT, end].forEach((t, i, a) => i && a[i] - a[i - 1] > 62 && W('film', `${proxy} silent from ${a[i - 1].toFixed(0)} s to ${a[i].toFixed(0)} s (speak at least once a minute)`));
  // the host opens and closes
  if (film.cast && scenes[0].speaker !== film.cast[0]) W(scenes[0].id, `the host (${film.cast[0]}) should open the video`);
  if (end < 290 || end > 490) W('film', `runtime ${(end / 60).toFixed(1)} min (rule: 5-8 min)`);
  console.log(`${scenes.length} lines, ${shotStarts.length - 1} shots, ${end.toFixed(1)} s`);
  warns.forEach((w) => console.log('  warn  ' + w));
  errors.forEach((e) => console.log('  ERROR ' + e));
  console.log(errors.length ? 'FAILED' : warns.length ? 'passed with warnings' : 'passed');
  if (errors.length) process.exit(1);
}
