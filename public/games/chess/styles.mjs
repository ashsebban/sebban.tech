const labels = { classic: 'Classic', modern: 'Simple Illustrated', illustrated: 'Detailed Illustrated' };
const medieval = { k:'king', q:'queen', r:'castle', n:'knight', b:'captain', p:'infantry' };
const mongol = { k:'khan', q:'khatun', r:'gate', n:'horse', b:'captain', p:'infantry' };
const sets = '../mongols-chess/';

// The selected value, stored preference and renderer share one source of truth.
export function bindPieceStyle(select, gameKey, initial, redraw, legacyIllustrated = 'illustrated') {
  const simpleReserved = gameKey === 'shogun' || gameKey.startsWith('sideways-');
  for (const [value, label] of Object.entries(labels)) {
    const option = new Option(label, value);
    option.disabled = simpleReserved && value === 'modern';
    select.add(option);
  }
  function load(key) {
    gameKey = key;
    let value = initial;
    try {
      const saved = localStorage.getItem(key + '.piece-style.v2');
      const old = localStorage.getItem(key + '.piece-style');
      if (Object.hasOwn(labels, saved)) value = saved;
      else if (old === 'classic') value = 'classic';
      else if (old === 'illustrated') value = legacyIllustrated;
    } catch {}
    select.value = simpleReserved && value === 'modern' ? 'illustrated' : value;
  }
  load(gameKey);
  select.addEventListener('change', () => {
    try { localStorage.setItem(gameKey + '.piece-style.v2', select.value); } catch {}
    redraw();
  });
  return { get value() { return select.value; }, load };
}

export function pieceArt(style, army, piece, {wall=false, archer=false, ready=false} = {}) {
  const [side, type] = piece;
  if (style === 'classic') return '../sideways-chess/pieces/' + side + type.toUpperCase() + '.svg';
  if ((army === 'classical' || army === 'shogun') && style === 'modern') return null;
  if (army === 'classical') return '../chess/sets/staunton-simple/' + side + '-' + medieval[type] + '.webp';
  if (army === 'shogun') return '../chess/sets/shogun-modern/' + side + '-' + medieval[type] + '.webp?v=7';
  if (army === 'mongol') {
    const role = wall ? 'wall' : archer && type === 'b' ? 'archer' : ready ? 'gate-lit' : mongol[type];
    if (style === 'modern') return sets + 'figure-set/' + side + '-' + role + '.webp?v=3';
    return sets + 'frontier-mongol/' + side + '-' + role + '.webp';
  }
  const role = wall ? 'wall' : archer && type === 'b' ? 'longbow' : medieval[type];
  if (army === 'chinese') return style === 'modern'
    ? '../chess/sets/chinese-modern/' + side + '-' + role + '.webp'
    : sets + 'chinese/' + side + '-' + (ready ? 'castle-lit' : role) + '.webp';
  return (style === 'modern' ? sets + 'medieval/' : '../chess/sets/medieval-illustrated/')
    + side + '-' + role + '.webp?v=4';
}
