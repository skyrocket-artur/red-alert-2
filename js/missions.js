// Кампания «Янтарный фронт» и карты сражений.
(() => {
const AF = globalThis.AF, D = AF.D;
AF.cast = {
  inga: { n: 'Инга Вальд', r: 'начальник штаба' }, otto: { n: 'Отто Брюн', r: 'главный механик' }, lynx: { n: 'Мира «Рысь»', r: 'гарпунщица' },
  drag: { n: 'Корвин Драг', r: 'маршал Трона' }, mort: { n: 'Селена Морт', r: 'канцлер Трона' },
};
const start = (g, money, fac = 'L') => { const a = g.opt.ups || {}; return g.addPlayer(0, { team: 0, fac, name: 'Вы', money: money + (a.funds ? 1500 : 0), mods: a }); };
const foe = (g, id, money, ai, o = {}) => g.addPlayer(id, { team: 1, fac: 'T', name: 'Медный Трон', money, ai: ai && g.mkAI(ai), ...o });
const noBase = g => !g.S.ents.some(e => e.o === 0 && e.hp > 0 && (e.b && D.b[e.k].cat !== 'x' || e.k === 'yard' || e.k === 'mcv')) && g.count(0, e => !e.b && D.u[e.k].w) < 3;
const left = (g, o, ks) => g.S.ents.some(e => e.o === o && e.hp > 0 && e.b && (ks ? ks.includes(e.k) : D.b[e.k].cat !== 'x' && D.b[e.k].cat !== 'def' || e.k === 'yard'));
const guard = (g, o, x, z, l) => g.squad(o, x, z, l, { guard: 1 });

const M = AF.missions = [
// ------------------------------------------------------------------ 1
{ id: 'm1', title: 'Ночь над гаванью', place: 'Порт Эльмхольм', theme: 'night', size: 64, seed: 11,
  hook: 'Удержать порт и сбросить десант в море',
  brief: [['inga', 'Командир, просыпайтесь. Медный Трон высадился в порту, пока мы праздновали мир. Мир, как видите, продержался девять дней.'],
    ['otto', 'База цела, котлы горячие, танки на ходу. Я даже кофе сварил. Правда, его только что взорвали.'],
    ['inga', 'Отбейте первые волны, затем уничтожьте их плацдарм на северо-востоке. Где-то в городе отрезан наш дозор. Успеете — выручите.']],
  outro: [['inga', 'Порт наш. В штабе плацдарма нашли карты бурения: Трон ищет не город, а то, что лежит под ним.']],
  obj: [{ k: 'camp', main: 1, t: 'Уничтожить плацдарм Трона' }, { k: 'scout', t: 'Спасти отрезанный дозор' }, { k: 'noloss', t: 'Не потерять ни одной Плавильни', keep: 1 }],
  map(m) {
    m.border(); m.blob(60, 62, 20, 1, .3); m.blob(4, 30, 7, 1); m.line([[0, 32], [14, 29], [26, 33]], 1.6, 1, 1);
    m.blob(30, 8, 5, 2); m.blob(6, 8, 6, 2); m.blob(38, 48, 4, 2); m.blob(44, 30, 3, 2); m.blob(24, 24, 3, 2);
    m.line([[14, 50], [26, 44], [34, 38], [34, 24], [46, 14], [54, 12]], 1.1, 3); m.line([[34, 38], [46, 40], [56, 32]], .8, 3); m.line([[14, 50], [10, 40], [12, 22], [26, 16], [46, 14]], .8, 3);
    m.rect(9, 28, 13, 34, 6); m.rect(9, 27, 13, 27, 3); m.rect(9, 35, 13, 35, 3);
    m.field(8, 56, 3); m.field(26, 54, 4, 800); m.field(20, 16, 3); m.field(56, 22, 3, 800); m.field(46, 34, 2.5);
    m.trees(20, 38, 5, .3); m.trees(16, 10, 5, .4); m.trees(52, 44, 5, .3); m.trees(40, 56, 4, .3); m.clear(16, 48, 8); m.clear(51, 12, 8); m.border();
  },
  setup(g) {
    start(g, 4500).ban = ['lab', 'air', 'hero', 'mcv', 'react', 'shop']; foe(g, 1, 2500, { first: 330, every: 190, size: 4, grow: 1, max: 14, mix: { rifle: 4, at: 2, flamer: 1, scorp: 2, crab: 2 } }).ban = ['lab', 'air'];
    g.base(0, 12, 44, [['yard', 0, 0], ['power', -4, 0], ['power', -4, 3], ['ref', 0, 6], ['bar', 5, 1], ['fac', 4, 5], ['mg', 9, -1], ['gun', 9, 3]]);
    g.base(1, 48, 8, [['yard', 0, 0], ['power', 5, 0], ['power', 5, 3], ['ref', 1, 5], ['bar', -4, 1], ['fac', -4, 5], ['mg', -6, 8], ['mg', 5, 10], ['gun', -1, 9]]);
    for (const [k, x, z] of [['house', 30, 36], ['house', 37, 36], ['house', 30, 41], ['house', 41, 42], ['clinic', 37, 21], ['house', 30, 21], ['mill', 36, 27]]) g.bld(k, 9, x, z, { now: 1 });
    g.squad(0, 24, 45, { rifle: 6, at: 2, tank: 3 });
    const sc = g.squad(0, 48, 38, { jeep: 1, sniper: 1, at: 2, rifle: 3 }); g.S.ms.sc = sc.map(e => e.id); guard(g, 1, 46, 26, { scorp: 1, rifle: 4 });
    g.wave(1, 34, 26, { rifle: 5, scorp: 1 }, 22, 45); g.after(12, 'hi'); g.after(75, 'w', 1); g.after(165, 'w', 2); g.after(240, 'go');
  },
  on: {
    hi(g) { g.say('inga', 'Контакт с востока. Дома можно занять пехотой: выберите солдат и нажмите на дом.'); },
    w(g, n) { g.wave(1, 45, 15, n === 1 ? { rifle: 5, flamer: 2, scorp: 1 } : { rifle: 5, at: 2, crab: 2, scorp: 1 }, 20, 46); g.say('inga', n === 1 ? 'Вторая волна идёт по главной дороге.' : 'Шагающие танки! Гранатомётчики, ваш выход.'); },
    go(g) { g.say('otto', 'Кажется, у них кончились желающие. Самое время нанести ответный визит.'); g.reveal(51, 13, 8, 20); },
  },
  tick(g) { const s = g.S.ms; if (!s.saved && s.sc.some(i => { const e = g.ent(i); return e && e.hp > 0 && Math.hypot(e.x - 16, e.z - 48) < 11; })) { s.saved = 1; g.ok('scout'); g.crate(20, 42, 1000); g.say('lynx', 'Дозор дома. Мы там одолжили у Трона ящик с янтарём, заберите у ворот.'); } if (!s.saved && !s.sc.some(i => g.alive(i))) g.no('scout'); if (!left(g, 1)) { g.ok('camp'); g.win(); } if (noBase(g)) g.lose('База уничтожена'); },
  die(g, t) { if (t.k === 'ref' && t.o === 0) g.no('noloss'); },
},
// ------------------------------------------------------------------ 2
{ id: 'm2', title: 'Янтарный экспресс', place: 'Каньон Сухих Ветров', theme: 'desert', size: 76, seed: 23,
  hook: 'Перехватить караваны Трона и забрать груз',
  brief: [['otto', 'Трон гонит янтарь через каньон, караван за караваном. А у нас как раз склад пустой. Чувствуете, куда я клоню?'],
    ['inga', 'Каждый разбитый янтаровоз оставляет груз. Уничтожьте двенадцать машин. Чем раньше начнёте грабить, тем быстрее вырастет база.'],
    ['lynx', 'Две старые скважины по краям каньона тоже ничьи. Пошлите инженера, и будут наши.']],
  outro: [['inga', 'На ящиках клеймо канцлера Морт. Столько янтаря нужно не для войны. Для чего-то одного и очень большого.']],
  obj: [{ k: 'trucks', main: 1, t: 'Уничтожить 12 янтаровозов' }, { k: 'wells', t: 'Захватить обе скважины' }, { k: 'post', t: 'Разрушить заставу Трона' }],
  map(m) {
    m.border(); for (const [x, z, r] of [[10, 22, 7], [26, 18, 6], [58, 20, 7], [68, 14, 6], [14, 50, 5], [34, 50, 4], [62, 52, 6], [70, 62, 6], [6, 70, 7], [42, 6, 5]]) m.blob(x, z, r, 2);
    m.line([[0, 36], [18, 34], [36, 38], [54, 34], [75, 38]], 1.6, 3, .6); m.line([[36, 38], [38, 52], [36, 62]], .9, 3); m.line([[44, 36], [44, 22], [36, 12]], .9, 3);
    m.field(24, 64, 4, 800); m.field(52, 64, 3.5, 800); m.field(24, 44, 2.5); m.field(52, 44, 2.5); m.field(48, 14, 3.5, 900); m.field(20, 8, 3);
    m.scatter(8, 2, 5); m.trees(46, 58, 5, .1); m.trees(20, 26, 4, .15); m.clear(37, 62, 8); m.clear(36, 13, 9); m.border(); for (const x of [0, 75]) for (let z = 33; z < 41; z++) m.set(x, z, 3);
  },
  setup(g) {
    start(g, 3500).ban = ['lab', 'air', 'hero']; foe(g, 1, 3000, { first: 260, every: 180, size: 5, max: 16, mix: { rifle: 3, at: 2, flamer: 2, scorp: 3, crab: 3 } }).ban = ['lab', 'air'];
    g.base(0, 36, 60, [['yard', 0, 0], ['power', -4, 0], ['power', -4, 3], ['ref', -1, 5], ['bar', 5, 0]]);
    g.base(1, 35, 9, [['yard', 0, 0], ['power', 5, 0], ['power', 5, 3], ['ref', 0, -4], ['bar', -4, 0], ['fac', -5, 4], ['gun', 1, 6], ['mg', 5, 7], ['mg', -2, 7]]);
    const w1 = g.bld('well', 9, 8, 42, { now: 1 }), w2 = g.bld('well', 9, 66, 30, { now: 1 }); g.S.ms = { k: 0, wv: 0, w: [w1.id, w2.id], esc: 0 };
    guard(g, 1, 10, 39, { rifle: 3 }); guard(g, 1, 66, 34, { rifle: 3, flamer: 1 });
    g.bld('house', 9, 30, 41, { now: 1 }); g.bld('mill', 9, 47, 38, { now: 1 }); g.bld('house', 9, 50, 29, { now: 1 });
    g.squad(0, 38, 55, { jeep: 2, tank: 3, rifle: 4, at: 2 }); g.after(55, 'conv'); g.after(8, 'hi');
  },
  on: {
    hi(g) { g.say('otto', 'Первый караван войдёт с запада через минуту. Советую поставить засаду у центральной развилки.'); g.reveal(36, 38, 6, 25); },
    conv(g) {
      const s = g.S.ms; if (s.k >= 12) return; const west = s.wv % 2 === 0, x = west ? 3 : 72, z = west ? 36 : 37, n = s.wv++, tx = west ? 73.5 : 1.5, tz = west ? 37.5 : 36.5;
      for (let i = 0; i < 3; i++) { const t = g.unit('truck', 1, x, z + i * 1.1 - 1); t.drop = 700; t.ord = { t: 'move', x: tx, z: tz }; t.a = west ? 1.57 : -1.57; }
      const es = g.squad(1, x + (west ? 3 : -3), z, n < 1 ? { scorp: 1, rifle: 2 } : n < 3 ? { scorp: 2, crab: 1 } : { crab: 2, scorp: 2, at: 2 }); g.cmd(es.map(e => e.id), 'amove', tx, tz);
      g.say('inga', west ? 'Караван вошёл в каньон с запада.' : 'Караван идёт с востока.'); g.reveal(x, z, 6, 12); g.after(95, 'conv');
    },
  },
  tick(g) { const s = g.S.ms; for (const e of g.S.ents) if (e.k === 'truck' && !e.ord && e.hp > 0) { if (e.x < 5 || e.x > 71) { e.hp = 0; e.gone = 1; s.esc++; } else e.ord = { t: 'move', x: e.x > 38 ? 73.5 : 1.5, z: 37 }; }
    s.txt = Math.min(12, s.k) + ' из 12'; if (s.w.every(i => g.ent(i)?.o === 0)) g.ok('wells'); if (s.w.some(i => !g.alive(i))) g.no('wells'); if (!left(g, 1)) g.ok('post'); if (s.k >= 12) { g.ok('trucks'); g.win(); } if (noBase(g)) g.lose('База уничтожена'); },
  die(g, t, by) { if (t.k === 'truck' && by && by.o === 0) { g.S.ms.k++; if (g.S.ms.k === 6) g.say('otto', 'Шесть! Я уже заказал новую кофеварку.'); } },
},
// ------------------------------------------------------------------ 3
{ id: 'm3', title: 'Чужими руками', place: 'Перевал Хельм', theme: 'snow', size: 68, seed: 31,
  hook: 'Без базы: пробраться в тыл и захватить вражескую',
  brief: [['lynx', 'Метель, перевал, вражеская база и мы впятером. Люблю такие вечера.'],
    ['inga', 'Своей базы не будет. Захватите инженером двор Трона, и его заводы начнут работать на вас. Со всеми чертежами.'],
    ['lynx', 'Пока я стою на месте, меня не видно. На северо-западе держат наших танкистов, снесите караульную башню, и они с нами.']],
  outro: [['lynx', 'В сейфе приказ канцлера: маршала Драга арестовать за отказ расстрелять шахтёров. Похоже, у нас появился интересный собеседник.']],
  obj: [{ k: 'cap', main: 1, t: 'Захватить главный двор Трона' }, { k: 'cit', main: 1, t: 'Уничтожить цитадель на востоке', hid: 1 }, { k: 'pris', t: 'Освободить пленных танкистов' }, { k: 'hero', t: 'Рысь должна выжить', keep: 1 }],
  map(m) {
    m.border(); m.line([[0, 46], [16, 44], [28, 50], [34, 67]], 2.2, 2, 1); m.blob(40, 44, 4, 2); m.blob(20, 30, 4, 2); m.blob(44, 26, 4, 2); m.blob(30, 8, 6, 2); m.blob(60, 40, 5, 2); m.blob(5, 28, 4, 2);
    m.rect(17, 43, 20, 49, 0); m.line([[8, 58], [18, 46], [26, 38], [30, 26], [32, 20]], .9, 3, .4); m.line([[32, 22], [44, 18], [56, 20]], 1, 3); m.line([[26, 38], [44, 36], [54, 26]], .8, 3);
    m.blob(52, 54, 7, 1); m.field(20, 14, 3.5, 900); m.field(38, 13, 3, 900); m.field(38, 30, 3, 800); m.field(58, 10, 3.5, 900);
    m.trees(8, 40, 5, .4); m.trees(24, 58, 5, .4); m.trees(40, 56, 6, .4); m.trees(12, 22, 5, .3); m.trees(50, 40, 5, .3); m.clear(29, 22, 6); m.clear(56, 20, 6); m.clear(60, 29, 4); m.clear(9, 57, 4); m.clear(10, 12, 4); m.border();
  },
  setup(g) {
    start(g, 1500); foe(g, 1, 1500, { build: false, first: 9999, defend: false, off: 1 }); foe(g, 2, 3000, { off: 1, every: 230, size: 3, grow: 1, max: 12 }).ban = ['bell', 'hammer'];
    const h = g.unit('hero', 0, 9, 57); g.squad(0, 7, 59, { eng: 3, sniper: 1 }); g.S.ms = { hero: h.id };
    const b = g.base(1, 28, 20, [['yard', 0, 0], ['power', 5, -3], ['power', 8, -3], ['ref', 5, 1], ['bar', -4, 0], ['fac', 0, 5], ['mg', -5, 4]]); g.S.ms.yard = b.yard.id; b.yard.imm = 1; g.pl(1).money = 1500;
    guard(g, 1, 19, 45, { rifle: 3 }); guard(g, 1, 25, 37, { rifle: 3, flamer: 1 }); guard(g, 1, 30, 29, { rifle: 4 }); guard(g, 1, 24, 22, { rifle: 2, at: 1 });
    const t = g.bld('mg', 1, 10, 14, { now: 1 }); g.S.ms.tw = t.id; guard(g, 1, 11, 17, { rifle: 3 }); g.addPlayer(4, { team: -1, fac: 'L', name: 'Пленные' }); g.S.ms.pr = g.squad(4, 7, 11, { tank: 3, mender: 1 }).map(e => e.id);
    g.base(2, 54, 16, [['yard', 0, 0], ['power', 5, 0], ['power', 5, 3], ['ref', 0, -5], ['bar', -4, 1], ['fac', 0, 5], ['radar', 6, 7], ['gun', -5, 5], ['mg', -5, 8], ['mg', 2, 10], ['gun', -4, -3]]); g.bld('citadel', 2, 59, 28, { now: 1 });
    g.bld('house', 9, 14, 53, { now: 1 }); g.bld('house', 9, 34, 38, { now: 1 }); g.crate(24, 44, 'rank'); g.after(6, 'hi');
  },
  on: { hi(g) { g.say('lynx', 'Часовые по одному. Я и снайпер вперёд, инженеры сзади и без геройства.'); }, atk(g) { g.say('inga', 'Восточный гарнизон понял, что база сменила хозяина. Ждите гостей.'); } },
  cap(g, t) { if (t.id === g.S.ms.yard && t.o === 0) { g.ok('cap'); g.show('cit'); t.imm = 0; for (const e of g.S.ents) if (e.o === 1 && e.b && e.k !== 'mg' && e.hp > 0) e.o = 0; for (const e of g.S.ents) if (e.o === 1 && e.k === 'harv') e.o = 0; g.pl(0).money += 3500; g.power(); { const a = g.pl(2).ai; a.off = 0; a.nx = g.S.tick / 20 + 215; } g.say('lynx', 'Двор наш, вместе со всем хозяйством. Теперь на востоке стоит цитадель, и она нас очень не любит.'); g.reveal(60, 29, 6, 20); g.after(150, 'atk'); } },
  die(g, t) { const s = g.S.ms; if (t.id === s.tw) { g.ok('pris'); for (const i of s.pr) { const e = g.ent(i); if (e) e.o = 0; } g.say('otto', 'Танкисты на свободе! И с ними мой лучший ремонтник.'); } if (t.id === s.hero) { g.no('hero'); g.say('inga', 'Рысь ранена, эвакуируем. Действуем без неё.'); } if (t.id === s.yard && g.S.obj.cap !== 1) g.lose('Двор разрушен, захватывать нечего'); if (t.k === 'citadel') { g.ok('cit'); if (g.S.obj.cap === 1) g.win(); } },
  tick(g) { if (g.S.obj.cap !== 1 && !g.count(0, e => e.k === 'eng')) { if (!g.S.ms.help) { g.S.ms.help = 1; g.S.fx.push({ t: 'para', x: 9, z: 57, end: g.S.tick + 100, o: 0, l: { eng: 2, rifle: 3 } }); g.say('inga', 'Сбрасываем двух инженеров к точке высадки. Последних.'); } else if (g.S.tick - (g.S.ms.hT ||= g.S.tick) > 200) g.lose('Не осталось инженеров'); } else if (g.S.ms.help && g.S.obj.cap !== 1) g.S.ms.hT = g.S.tick; if (g.S.obj.cap === 1 && noBase(g)) g.lose('База потеряна'); },
},
// ------------------------------------------------------------------ 4
{ id: 'm4', title: 'Три маяка', place: 'Архипелаг Сольве', theme: 'spring', size: 80, seed: 47,
  hook: 'Захватить маяки и удержать сигнал',
  brief: [['inga', 'На трёх островах стоят маяки древних. Каждый удержанный маяк посылает сигнал. Наберём полный заряд первыми, и увидим, что ищет Трон.'],
    ['otto', 'Маяк берётся инженером, как обычное здание. Держать надо пушками, как обычное здание.'],
    ['inga', 'Трон тоже умеет считать до трёх. Если они наберут заряд раньше, всё зря.']],
  outro: [['inga', 'Сигнал показал сердце. Буквально: под плато Ур бьётся янтарная жила размером с город. Морт хочет его разбудить.']],
  obj: [{ k: 'sig', main: 1, t: 'Набрать полный сигнал маяков' }, { k: 'all', t: 'Держать все три маяка сразу' }, { k: 'fast', t: 'Враг не должен набрать и половины', keep: 1 }],
  map(m) {
    m.t.fill(1); m.blob(16, 62, 15, 0, .15); m.blob(64, 16, 15, 0, .15); m.blob(16, 18, 11, 0, .2); m.blob(64, 62, 11, 0, .2); m.blob(40, 40, 12, 0, .2);
    m.line([[16, 58], [16, 18]], 2, 0, .6); m.line([[20, 62], [64, 62]], 2, 0, .6); m.line([[64, 58], [64, 18]], 2, 0, .6); m.line([[60, 18], [16, 18]], 2, 0, .6); m.line([[18, 60], [40, 40], [62, 18]], 2.2, 0, .6);
    m.line([[16, 60], [16, 18], [62, 18], [62, 62], [18, 62], [62, 18]], .8, 3); for (const [a, b, c, d] of [[14, 36, 18, 40], [36, 60, 42, 64], [62, 36, 66, 42], [36, 16, 42, 20]]) m.bridge(a, b, c, d);
    m.blob(46, 48, 3, 2); m.blob(33, 33, 3, 2); m.blob(10, 12, 3, 2); m.blob(70, 68, 3, 2);
    m.field(8, 64, 3.5, 900); m.field(20, 73, 3, 900); m.field(72, 14, 3.5, 900); m.field(60, 6, 3, 900); m.field(46, 34, 3, 900); m.field(34, 46, 3, 900); m.field(22, 22, 3, 700); m.field(58, 58, 3, 700);
    m.trees(24, 56, 5, .2); m.trees(56, 24, 5, .2); m.trees(12, 24, 4, .3); m.trees(68, 56, 4, .3); m.clear(15, 60, 7); m.clear(65, 17, 7); m.border(1);
  },
  setup(g) {
    start(g, 5000).ban = ['mirror', 'mcv']; foe(g, 1, 6000, { first: 260, every: 175, size: 4, max: 20, order: ['ref', 'bar', 'fac', 'radar', 'gun', 'mg', 'ref', 'air', 'aa', 'lab', 'gun'] }).ban = ['bell'];
    g.base(0, 14, 58, [['yard', 0, 0], ['power', -4, 0], ['power', -4, 3], ['ref', -1, 5], ['bar', 5, 0], ['fac', 5, 4]]);
    g.base(1, 63, 14, [['yard', 0, 0], ['power', 5, 0], ['power', 5, 3], ['ref', 0, -5], ['bar', -4, 0], ['fac', -1, 5], ['gun', -5, 4], ['mg', -5, -2]]);
    g.S.ms = { b: [g.bld('beacon', 9, 13, 15, { now: 1 }).id, g.bld('beacon', 9, 39, 39, { now: 1 }).id, g.bld('beacon', 9, 65, 63, { now: 1 }).id], a: 0, e: 0 }; g.S.ms.b.forEach(i => g.ent(i).imm = 1);
    for (const [x, z] of [[43, 42], [36, 36], [18, 14], [60, 66]]) g.bld('house', 9, x, z, { now: 1 });
    g.squad(0, 21, 58, { eng: 2, rifle: 4, tank: 2, jeep: 1 }); g.after(50, 'grab'); g.after(8, 'hi'); g.crate(40, 46, 1500);
  },
  on: { hi(g) { for (const i of g.S.ms.b) { const e = g.ent(i); g.reveal(e.x, e.z, 4, 20); } g.say('inga', 'Маяки отмечены на карте. Центральный удерживать труднее всего, зато через него идут все дороги.'); },
    grab(g) { const s = g.S.ms, t = s.b.map(i => g.ent(i)).filter(e => e.o !== 1).sort((a, b) => Math.hypot(a.x - 64, a.z - 16) - Math.hypot(b.x - 64, b.z - 16))[0]; if (t && left(g, 1, ['bar', 'yard'])) { const e = g.squad(1, 60, 20, { eng: 1, crab: 1, rifle: 3 }); g.cmd(e.filter(q => q.k !== 'eng').map(q => q.id), 'amove', t.x, t.z + 2); e[0].ord = { t: 'cap', id: t.id }; } g.after(75, 'grab'); } },
  tick(g) { const s = g.S.ms; let a = 0, e = 0; for (const i of s.b) { const o = g.ent(i).o; if (o === 0) a++; else if (o === 1) e++; } s.a += a / 24; s.e += e / 30 * D.diff[g.S.diff].wave; if (a === 3) g.ok('all'); if (s.e >= 50) g.no('fast'); s.txt = Math.min(100, s.a | 0) + '%, враг ' + Math.min(100, s.e | 0) + '%'; if (s.a >= 100) { g.ok('sig'); g.win(); } else if (s.e >= 100) g.lose('Трон собрал сигнал первым'); if (noBase(g)) g.lose('База уничтожена'); },
},
// ------------------------------------------------------------------ 5
{ id: 'm5', title: 'Перебежчик', place: 'Город Линден', theme: 'town', size: 72, seed: 59,
  hook: 'Спасти маршала, который вчера был врагом',
  brief: [['drag', 'Говорит маршал Драг. Я сорок лет служил Трону. Вчера мне приказали стрелять в шахтёров. Сегодня я иду к вам, и за мной идёт вся моя бывшая армия.'],
    ['inga', 'Поезд заберёт его через девять минут. До этого весь город превратится в крепость. Дома крепкие, мостов три, выбирайте, где встретить гостей.'],
    ['otto', 'Его машину зовут «Чёрный Краб». Пусть только не паркуется на моей клумбе.']],
  outro: [['drag', 'Вы держались лучше, чем моя гвардия. У меня есть чертежи Колокола. И долг, который я собираюсь вернуть.']],
  obj: [{ k: 'hold', main: 1, t: 'Продержаться до прибытия поезда' }, { k: 'dragl', main: 1, t: 'Драг должен выжить', keep: 1 }, { k: 'art', t: 'Уничтожить осадную батарею' }, { k: 'hall', t: 'Сохранить госпиталь', keep: 1 }],
  map(m) {
    m.border(); m.line([[0, 24], [20, 22], [36, 26], [52, 22], [71, 25]], 2.2, 1, .7); m.line([[52, 22], [56, 44], [50, 71]], 2.2, 1, .8);
    m.rect(12, 40, 46, 64, 0); m.line([[28, 0], [28, 50]], 1.2, 3); m.line([[10, 50], [46, 50], [71, 48]], 1.2, 3); m.line([[12, 50], [12, 12], [28, 6]], .9, 3); m.line([[28, 50], [28, 68]], .9, 3); m.line([[38, 38], [38, 62]], .8, 3); m.line([[14, 38], [44, 38]], .8, 3);
    m.bridge(26, 21, 30, 29); m.bridge(10, 19, 14, 27); m.bridge(50, 46, 60, 51); m.rect(27, 20, 29, 30, 6);
    m.field(8, 60, 3.5, 900); m.field(34, 66, 3.5, 900); m.field(18, 34, 2.5, 700); m.field(62, 60, 4, 900); m.field(48, 10, 4, 900);
    m.blob(66, 8, 5, 2); m.blob(4, 8, 4, 2); m.trees(40, 12, 5, .3); m.trees(18, 10, 4, .3); m.trees(64, 36, 5, .3); m.trees(44, 32, 3, .2); m.border(); for (let z = 47; z < 51; z++) m.set(71, z, 3); for (let x = 26; x < 31; x++) m.set(x, 0, 3);
  },
  setup(g) {
    start(g, 6500).ban = ['mirror', 'mcv']; foe(g, 1, 0, null);
    g.base(0, 26, 55, [['yard', 0, 0], ['power', -5, 0], ['power', -5, 3], ['react', -8, 0], ['ref', 0, 5], ['bar', 5, 0], ['fac', 6, 4], ['radar', -5, 6], ['mg', 25 - 26, -20], ['mg', 5, -20], ['gun', 1 - 14, -22], ['gun', 19, -8]]);
    for (const [k, x, z] of [['house', 21, 40], ['house', 32, 40], ['house', 40, 40], ['house', 14, 41], ['house', 40, 46], ['house', 32, 33], ['mill', 22, 32], ['mill', 45, 44], ['house', 40, 53], ['house', 14, 33]]) g.bld(k, 9, x, z, { now: 1 });
    const h = g.bld('clinic', 9, 32, 45, { now: 1 }), dr = g.unit('drag', 0, 28, 47, { guard: 1 }); g.S.ms = { hall: h.id, drag: dr.id, t: 540, n: 0, art: [] };
    g.squad(0, 28, 36, { rifle: 8, at: 4, tank: 3 }); g.squad(0, 42, 50, { rifle: 4, at: 2, tank: 1 }); g.after(45, 'w'); g.after(200, 'art'); g.after(6, 'hi');
  },
  on: {
    hi(g) { g.say('drag', 'Они пойдут по трём мостам. Сначала северный. Я сам учил их этому плану.'); },
    w(g) { const s = g.S.ms, n = s.n++, L = [[28, 3, 28, 46], [69, 48, 38, 50], [12, 13, 20, 48]], k = [0, 1, 0, 2, 1, 0, 2, 1, 0, 1, 2][n % 11], p = L[k]; const W = [{ rifle: 6, flamer: 1 }, { rifle: 4, scorp: 2 }, { crab: 2, rifle: 4 }, { flamer: 3, at: 3, scorp: 2 }, { crab: 3, at: 2 }, { locust: 3, rifle: 5 }, { crab: 3, scorp: 3 }, { hammer: 1, rifle: 6 }, { crab: 4, at: 4 }, { hammer: 1, crab: 2, flamer: 4 }, { hammer: 2, crab: 3 }][Math.min(n, 10)];
      if (s.t > 25) { g.wave(1, p[0], p[1], W, p[2], p[3]); g.say(n % 3 ? 'inga' : 'drag', ['Колонна на северном мосту.', 'Атака с востока, через восточный мост.', 'Заходят с северо-запада.'][k]); if (n > 4 && n % 2) { const q = L[(k + 1) % 3]; g.wave(1, q[0], q[1], { rifle: 4, scorp: 1 }, q[2], q[3]); } } g.after(56, 'w'); },
    art(g) { const s = g.S.ms; s.art = guard(g, 1, 62, 40, { mortar: 3, rifle: 4 }).map(e => e.id); s.art0 = 1; g.say('drag', 'Осадная батарея за восточной рекой. Пока она стреляет, город горит. Я бы нанёс ей визит.'); g.reveal(62, 40, 5, 30); g.after(4, 'fire'); },
    fire(g) { const s = g.S.ms, a = s.art.map(i => g.ent(i)).filter(e => e && e.hp > 0 && e.k === 'mortar'); if (!a.length) return; const T = g.S.ents.filter(e => e.b && e.hp > 0 && e.o === 0); const t = T[Math.floor(g.rnd() * T.length)]; if (t) for (const e of a) { if (e.tg) continue; e.cd = 0; g.fire(e, t, D.w.mortar); } g.after(9, 'fire'); },
  },
  tick(g) { const s = g.S.ms; if (s.t > 0) { s.t -= .5; s.txt = (s.t / 60 | 0) + ':' + String(Math.floor(s.t % 60)).padStart(2, '0'); } if (s.art0 && !s.art.some(i => g.ent(i)?.k === 'mortar')) g.ok('art'); if (s.t <= 0) { if (s.art0 && g.S.obj.art === 0) g.no('art'); g.ok('hold'); g.win(); } if (noBase(g)) g.lose('Город пал'); },
  die(g, t) { const s = g.S.ms; if (t.id === s.drag) { g.no('dragl'); g.lose('Маршал Драг погиб'); } if (t.id === s.hall) g.no('hall'); },
},
// ------------------------------------------------------------------ 6
{ id: 'm6', title: 'Два берега', place: 'Река Моргана', theme: 'autumn', size: 84, seed: 71,
  hook: 'Большая война: две базы, две фракции техники, одна река',
  brief: [['drag', 'Мои мастера привезли чертежи. Захватите или постройте завод Трона, и в ваших рядах пойдут Крабы и Молоты.'],
    ['inga', 'Реку держат две базы. Восточная прячется за осадными башнями, но питается от котлов на южном берегу. Нет энергии, нет башен.'],
    ['otto', 'Лаборатория разрешена, авиация разрешена. Командир, вы понимаете, что меня сегодня нельзя оставлять без присмотра?']],
  outro: [['inga', 'Путь на плато Ур открыт. И оттуда только что донёсся звон. В трёх сотнях километров отсюда треснули стёкла.']],
  obj: [{ k: 'both', main: 1, t: 'Уничтожить обе базы Трона' }, { k: 'pow', t: 'Обесточить восточную базу' }, { k: 'cfac', t: 'Захватить завод Трона' }],
  map(m) {
    m.border(); m.line([[0, 30], [20, 34], [40, 42], [56, 40], [83, 52]], 3, 1, 1); for (const [x, z, r] of [[12, 44, 4], [40, 60, 5], [62, 72, 5], [28, 20, 5], [50, 26, 4], [76, 32, 5], [6, 6, 5]]) m.blob(x, z, r, 2);
    m.line([[16, 70], [26, 56], [28, 36], [22, 22], [16, 14]], 1, 3); m.line([[26, 56], [50, 56], [62, 46], [66, 28], [68, 16]], 1, 3); m.line([[16, 14], [40, 14], [68, 16]], 1, 3); m.bridge(24, 32, 31, 42); m.bridge(58, 38, 66, 49); m.line([[50, 56], [70, 62]], .8, 3);
    m.field(8, 74, 4, 900); m.field(26, 74, 3.5, 900); m.field(38, 50, 3, 800); m.field(54, 62, 3.5, 900); m.field(8, 20, 4, 900); m.field(26, 8, 3, 900); m.field(74, 8, 4, 900); m.field(56, 14, 3, 900); m.field(44, 32, 3, 1000);
    m.trees(14, 56, 5, .3); m.trees(34, 26, 5, .3); m.trees(58, 32, 4, .3); m.trees(76, 72, 6, .4); m.trees(44, 72, 5, .3); m.clear(16, 68, 8); m.clear(15, 12, 9); m.clear(69, 15, 8); m.clear(73, 60, 4); m.border();
  },
  setup(g) {
    start(g, 7000).ban = ['mirror']; foe(g, 1, 6000, { first: 240, every: 200, size: 5, max: 20 }).ban = ['bell']; foe(g, 2, 7000, { first: 330, every: 220, size: 6, max: 22 }, { name: 'Гвардия Трона' }).ban = ['bell', 'react', 'power'];
    g.base(0, 14, 66, [['yard', 0, 0], ['power', -4, 0], ['power', -4, 3], ['ref', 0, 5], ['bar', 5, 0], ['fac', 5, 4], ['gun', 8, -4]]);
    g.base(1, 14, 11, [['yard', 0, 0], ['power', -4, 0], ['power', -4, 3], ['power', -4, -3], ['ref', 0, 5], ['bar', 5, -2], ['fac', 5, 4], ['radar', 5, -5], ['gun', 9, 8], ['mg', 6, 9], ['gun', 10, 2], ['aa', 3, -3]]);
    const b = g.base(2, 68, 12, [['yard', 0, 0], ['ref', 0, -5], ['bar', -5, 0], ['fac', -4, 4], ['radar', 5, 0], ['lab', 5, 4], ['tmor', -6, 9], ['tmor', 1, 9], ['gun', -3, 9], ['gun', -7, 3], ['mg', -8, 6], ['aa', 4, -3], ['mg', 4, 8]]);
    const r1 = g.bld('react', 2, 72, 58, { now: 1 }), r2 = g.bld('react', 2, 72, 62, { now: 1 }); g.bld('gun', 2, 69, 60, { now: 1 }); g.bld('mg', 2, 69, 63, { now: 1 }); guard(g, 2, 68, 61, { rifle: 4, crab: 1 }); g.S.ms = { r: [r1.id, r2.id] };
    g.pl(1).ban.push('hammer'); g.bld('well', 9, 46, 36, { now: 1 }); g.bld('clinic', 9, 34, 56, { now: 1 }); for (const [x, z] of [[30, 52], [22, 50], [55, 53], [60, 34]]) g.bld('house', 9, x, z, { now: 1 });
    g.squad(0, 22, 62, { tank: 3, crab: 2, rifle: 4, at: 2, eng: 2 }); g.after(8, 'hi');
  },
  on: { hi(g) { g.reveal(73, 61, 5, 25); g.say('drag', 'Котлы на юго-востоке, охрана слабая. Начните с них, и восточная база ослепнет.'); } },
  tick(g) { const s = g.S.ms; if (g.S.obj.pow === 0 && s.r.every(i => !g.alive(i) || g.ent(i).o === 0)) { g.ok('pow'); g.say('inga', 'Осадные башни встали. Восток открыт.'); } const a = !left(g, 1), b = !left(g, 2, ['yard', 'fac', 'bar', 'ref', 'lab', 'radar']); s.txt = (a ? 1 : 0) + (b ? 1 : 0) + ' из 2'; if (a && b) { g.ok('both'); g.win(); } if (noBase(g)) g.lose('База уничтожена'); },
  cap(g, t) { if (t.k === 'fac' && t.o === 0) { g.ok('cfac'); g.say('otto', 'Завод с ногами! Я всегда знал, что танкам не хватает коленей.'); } },
},
// ------------------------------------------------------------------ 7
{ id: 'm7', title: 'Колокол', place: 'Плато Ур', theme: 'snow', size: 84, seed: 83,
  hook: 'Заставить замолчать супероружие канцлера',
  brief: [['mort', 'Командир Лиги. Вы слышали, как звенит земля? Это не оружие. Это колыбельная, только наоборот.'],
    ['drag', 'Колокол бьёт каждые несколько минут. Три резонатора усиливают звон. Каждый разрушенный резонатор удлиняет паузу между ударами.'],
    ['otto', 'А я собрал кое-что на крыше лаборатории. Зеркало. Большое. На солнце лучше не смотреть, и под него лучше не вставать.']],
  outro: [['mort', 'Вы сломали инструмент. Но мелодия уже сыграна. Слышите? Оно открывает глаза.']],
  obj: [{ k: 'bell', main: 1, t: 'Уничтожить Колокол' }, { k: 'res', t: 'Разрушить три резонатора' }, { k: 'sun', t: 'Применить Солнечное зеркало' }],
  map(m) {
    m.border(); for (const [x, z, r] of [[42, 42, 6], [20, 40, 5], [40, 20, 5], [60, 58, 5], [58, 34, 4], [30, 60, 4], [74, 50, 5], [50, 74, 5], [6, 50, 4]]) m.blob(x, z, r, 2); m.blob(76, 76, 9, 1); m.blob(8, 8, 8, 1);
    m.line([[16, 68], [30, 52], [34, 32], [50, 22], [68, 14]], 1, 3, .5); m.line([[16, 68], [40, 66], [54, 50], [66, 36], [68, 14]], 1, 3, .5); m.line([[34, 32], [22, 22]], .8, 3); m.line([[54, 50], [70, 62]], .8, 3);
    m.field(6, 66, 4, 900); m.field(22, 76, 4, 900); m.field(26, 46, 3, 900); m.field(48, 60, 3.5, 900); m.field(20, 14, 4, 900); m.field(76, 24, 4, 900); m.field(56, 6, 4, 900); m.field(48, 32, 3, 1000);
    m.trees(10, 34, 6, .4); m.trees(34, 74, 5, .4); m.trees(30, 10, 5, .3); m.trees(66, 70, 5, .3); m.clear(14, 68, 8); m.clear(68, 14, 9); m.clear(22, 24, 4); m.clear(70, 60, 4); m.clear(44, 27, 3); m.border();
  },
  setup(g) {
    const p = start(g, 9000); foe(g, 1, 9000, { first: 260, every: 165, size: 7, max: 28, nosup: 1 });
    g.base(0, 13, 65, [['yard', 0, 0], ['power', -4, 0], ['power', -4, 3], ['react', -4, -4], ['ref', 0, 5], ['bar', 5, 0], ['fac', 5, 4], ['radar', 0, -5], ['gun', 9, -3], ['aa', 4, -3]]);
    g.base(1, 67, 11, [['yard', 0, 0], ['react', 5, -3], ['react', 8, -3], ['react', 5, 0], ['ref', 0, -5], ['bar', -5, 0], ['fac', -4, 5], ['fac', 1, 10], ['radar', 5, 4], ['lab', 5, 7], ['air', -6, -5], ['gun', -8, 2], ['gun', -7, 9], ['mg', -8, 5], ['mg', -4, 12], ['gun', 3, 14], ['tmor', -3, 10], ['aa', -5, 3], ['aa', 4, 12]]);
    const bell = g.bld('bell', 1, 76, 19, { now: 1 }); const r = [[21, 22], [69, 60], [43, 26]].map(([x, z]) => { const e = g.bld('reson', 1, x, z, { now: 1 }); g.bld('gun', 1, x - 2, z + 2, { now: 1 }); g.bld('mg', 1, x + 3, z + 1, { now: 1 }); guard(g, 1, x, z + 4, { rifle: 4, crab: 1, at: 1 }); return e.id; });
    g.S.ms = { bell: bell.id, r, cd: 240 }; g.bld('well', 9, 38, 56, { now: 1 }); for (const [x, z] of [[30, 48], [48, 54], [32, 36]]) g.bld('house', 9, x, z, { now: 1 });
    g.squad(0, 21, 63, { tank: 4, rail: 1, rifle: 4, at: 3, hero: 1 }); g.after(8, 'hi');
  },
  on: { hi(g) { g.say('drag', 'Резонаторы отмечены. Ближайший стоит на севере, у озера.'); for (const i of g.S.ms.r) { const e = g.ent(i); g.reveal(e.x, e.z, 4, 25); } } },
  tick(g) {
    const s = g.S.ms, n = s.r.filter(i => g.alive(i)).length; if (g.alive(s.bell)) { s.cd -= .5; s.txt = 'удар через ' + (s.cd / 60 | 0) + ':' + String(Math.max(0, Math.floor(s.cd % 60))).padStart(2, '0'); if (s.cd <= 0) { s.cd = [420, 330, 260, 200][n]; const B = g.S.ents.filter(e => e.b && e.o === 0 && e.hp > 0 && D.b[e.k].cat !== 'x'); const t = B[Math.floor(g.rnd() * B.length)]; if (t) { g.S.fx.push({ t: 'bell', x: t.x, z: t.z, s: g.S.tick + 100, end: g.S.tick + 100 + 60 + n * 20, o: 1 }); g.ev.push({ t: 'bell', x: t.x, z: t.z, o: 1 }); } if (!s.first) { s.first = 1; g.say('mort', 'Слушайте. Это она поёт для вас.'); } } }
    if (!n) g.ok('res'); if (g.pl(0).pw.sup > 0 && g.S.fx.some(f => f.t === 'sun' && f.o === 0)) g.ok('sun'); if (noBase(g)) g.lose('База уничтожена');
  },
  die(g, t) { if (t.id === g.S.ms.bell) { g.ok('bell'); g.win(); } if (g.S.ms.r?.includes(t.id)) g.say('otto', 'Резонатор замолчал. Стаканы на кухне передают спасибо.'); },
  cap(g, t) { if (t.id === g.S.ms.bell && t.o === 0) { g.ok('bell'); g.win(); } },
},
// ------------------------------------------------------------------ 8
{ id: 'm8', title: 'Сердце янтаря', place: 'Кратер Ур', theme: 'ash', size: 90, seed: 97,
  hook: 'Разбуженная машина, безумный канцлер и последний союзник',
  brief: [['mort', 'Тысячу лет оно спало. Левиафан построили не люди. И слушаться он будет не людей.'],
    ['drag', 'Половина моей гвардии перешла на нашу сторону и дерётся на западе кратера. Я с ними. Долг есть долг.'],
    ['inga', 'Левиафан скоро поднимется и пойдёт на всех подряд. Готовьтесь. Потом цитадель Морт. Потом, клянусь, отпуск.']],
  outro: [['inga', 'Левиафан остыл. Морт исчезла в кратере, и янтарь впервые за сто лет перестал светиться.'], ['drag', 'Трон пуст. Пусть таким и останется. Мои люди идут домой, и ваши тоже.'], ['otto', 'Командир, докладываю: кофеварка цела. Победа полная.'], ['lynx', 'Только я одна вижу, что вон тот камень опять светится?']],
  obj: [{ k: 'lev', main: 1, t: 'Уничтожить Левиафана' }, { k: 'mort', main: 1, t: 'Разрушить цитадель Морт' }, { k: 'ally', t: 'База Драга должна уцелеть', keep: 1 }, { k: 'heart', t: 'Захватить обе скважины у сердца' }],
  map(m) {
    m.border(); for (const [x, z, r] of [[26, 42, 5], [44, 62, 5], [64, 48, 5], [48, 26, 5], [12, 46, 4], [70, 70, 6], [84, 48, 5], [30, 86, 4]]) m.blob(x, z, r, 2); m.blob(45, 45, 5, 1, .1);
    m.line([[70, 78], [58, 62], [36, 54], [20, 34], [16, 18]], 1, 3, .6); m.line([[16, 18], [40, 18], [56, 34], [58, 62]], 1, 3, .6); m.line([[56, 34], [74, 16]], 1, 3);
    m.field(56, 82, 4, 1000); m.field(82, 72, 4, 1000); m.field(60, 72, 3, 900); m.field(8, 28, 4, 900); m.field(28, 8, 4, 900); m.field(82, 26, 4, 1000); m.field(62, 8, 4, 1000); m.field(36, 48, 3, 1200); m.field(54, 40, 3, 1200); m.field(34, 34, 3, 1000);
    m.trees(76, 58, 5, .2); m.trees(24, 60, 6, .2); m.trees(40, 8, 4, .2); m.clear(71, 77, 9); m.clear(15, 17, 8); m.clear(74, 15, 9); m.clear(84, 19, 4); m.clear(45, 38, 3); m.clear(40, 52, 3); m.border();
  },
  setup(g) {
    start(g, 10000); foe(g, 1, 10000, { first: 260, every: 170, size: 7, max: 30 }); g.addPlayer(3, { team: 0, fac: 'T', name: 'Гвардия Драга', money: 7000, ai: g.mkAI({ first: 300, every: 200, size: 6, max: 14, order: ['aa', 'gun'] }) }).ban = ['bell', 'hammer']; g.addPlayer(5, { team: 5, fac: 'T', name: 'Левиафан' });
    g.base(0, 70, 74, [['yard', 0, 0], ['power', 4, 0], ['power', 4, 3], ['react', 7, 0], ['ref', 0, 5], ['bar', -4, 0], ['fac', -5, 4], ['radar', 4, 6], ['gun', -6, -3], ['gun', 1, -4], ['aa', -2, -3]]);
    const d = g.base(3, 14, 15, [['yard', 0, 0], ['react', -4, 0], ['power', -4, 3], ['power', -4, 6], ['ref', 0, 5], ['bar', 5, -1], ['fac', 5, 3], ['radar', 0, -5], ['gun', 9, 7], ['gun', 11, 1], ['mg', 7, 8], ['aa', 5, -4], ['mg', 11, 4]]);
    g.base(1, 73, 12, [['yard', 0, 0], ['react', 5, -3], ['react', 8, -3], ['react', 8, 0], ['react', 5, 0], ['ref', 0, -5], ['bar', -5, 0], ['fac', -4, 5], ['fac', 1, 8], ['radar', 5, 4], ['lab', 8, 4], ['air', -7, -5], ['gun', -9, 2], ['gun', -8, 9], ['mg', -9, 5], ['mg', -5, 12], ['gun', 1, 13], ['tmor', -4, 9], ['tmor', 5, 12], ['aa', -6, 3], ['aa', 3, 12], ['mg', 7, 11]]);
    const c = g.bld('citadel', 1, 83, 19, { now: 1 }), w1 = g.bld('well', 9, 45, 37, { now: 1 }), w2 = g.bld('well', 9, 39, 51, { now: 1 }), dr = g.unit('drag', 3, 24, 24, { guard: 1 });
    g.S.ms = { cit: c.id, w: [w1.id, w2.id], ay: d.yard.id, lev: 0, drag: dr.id }; g.squad(0, 63, 71, { tank: 4, rail: 2, crab: 2, hero: 1, rifle: 4, at: 4 }); g.after(8, 'hi'); g.after(300, 'wake0'); g.after(330, 'wake');
  },
  on: {
    hi(g) { g.say('drag', 'Вижу вас на карте, командир. Держим запад. Когда машина проснётся, бейте её издалека и вместе.'); },
    wake0(g) { g.say('mort', 'Просыпайся.'); g.ev.push({ t: 'quake', x: 45, z: 45 }); g.reveal(45, 45, 10, 45); },
    wake(g) { const e = g.unit('lev', 5, 50, 50); g.S.ms.lev = e.id; g.say('otto', 'Шесть ног, одна пушка, ноль тормозов. Рельсовые пушки и авиацию сюда!'); g.ev.push({ t: 'quake', x: 48, z: 48 }); g.after(5, 'walk'); },
    walk(g) { const e = g.ent(g.S.ms.lev); if (!e) return; const T = [[66, 66], [24, 24], [60, 30], [40, 56]]; const p = T[(g.S.ms.wi = (g.S.ms.wi || 0) + 1) % 4]; g.cmd([e.id], 'amove', p[0], p[1]); g.after(70, 'walk'); },
  },
  tick(g) { const s = g.S.ms, L = g.ent(s.lev); s.txt = L ? 'Левиафан ' + Math.ceil(L.hp / L.mhp * 100) + '%' : g.S.obj.lev === 1 ? 'Левиафан повержен' : ''; if (s.w.every(i => g.ent(i)?.o === 0)) g.ok('heart'); if (g.S.obj.lev === 1 && g.S.obj.mort === 1) g.win(); if (noBase(g)) g.lose('База уничтожена'); },
  die(g, t) { const s = g.S.ms; if (t.k === 'lev') { g.ok('lev'); g.crate(t.x, t.z, 3000); g.say('drag', 'Стоит. Молчит. Дымится. Хорошая работа.'); } if (t.id === s.cit) { g.ok('mort'); g.say('mort', 'Вы... даже не спросили... чьё это сердце.'); } if (t.id === s.ay) { g.no('ally'); g.say('drag', 'Базы больше нет. Мы ещё есть. Продолжайте.'); } },
  cap(g, t) { if (t.id === g.S.ms.cit && t.o === 0) g.ok('mort'); },
},
];

// ---------- свободные сражения ----------
AF.maps = [
  { id: 's1', title: 'Перекрёсток', theme: 'spring', size: 64, starts: [[12, 50], [50, 12]], map(m) { m.border(); m.blob(32, 32, 4, 2); m.blob(16, 18, 5, 2); m.blob(47, 46, 5, 2); m.line([[12, 50], [12, 30], [50, 12]], 1, 3, .5); m.line([[12, 50], [36, 50], [50, 12]], 1, 3, .5); m.field(6, 56, 3, 900); m.field(20, 58, 3, 900); m.field(57, 6, 3, 900); m.field(43, 5, 3, 900); m.field(24, 38, 3, 900); m.field(39, 25, 3, 900); m.field(8, 10, 3.5, 1000); m.field(55, 54, 3.5, 1000); m.trees(28, 44, 4, .2); m.trees(36, 18, 4, .2); m.clear(13, 51, 6); m.clear(51, 13, 6); m.border(); }, extra: [['well', 26, 26], ['well', 36, 36], ['house', 22, 30], ['house', 40, 31], ['clinic', 8, 14]] },
  { id: 's2', title: 'Две переправы', theme: 'autumn', size: 72, starts: [[13, 58], [56, 13]], map(m) { m.border(); m.line([[0, 8], [22, 28], [48, 44], [71, 64]], 3, 1, 1); m.line([[13, 58], [18, 24], [56, 13]], 1, 3); m.line([[13, 58], [48, 56], [58, 14]], 1, 3); m.bridge(12, 16, 22, 28); m.bridge(47, 40, 58, 56); m.field(6, 64, 3.5, 900); m.field(24, 64, 3, 900); m.field(64, 6, 3.5, 900); m.field(46, 7, 3, 900); m.field(32, 46, 3, 900); m.field(38, 26, 3, 900); m.field(62, 40, 3, 1000); m.field(8, 32, 3, 1000); m.blob(30, 56, 3, 2); m.blob(42, 16, 3, 2); m.trees(20, 44, 5, .3); m.trees(52, 28, 5, .3); m.clear(14, 59, 6); m.clear(57, 14, 6); m.border(); }, extra: [['well', 26, 50], ['well', 44, 21], ['house', 22, 34], ['house', 46, 34], ['clinic', 36, 60], ['mill', 60, 30]] },
  { id: 's3', title: 'Белая пустошь', theme: 'snow', size: 84, starts: [[14, 68], [67, 13]], map(m) { m.border(); m.blob(42, 42, 7, 1, .2); for (const [x, z] of [[24, 24], [60, 60], [24, 50], [58, 32], [10, 40], [74, 44]]) m.blob(x, z, 4, 2); m.line([[14, 68], [30, 40], [40, 28], [67, 13]], 1, 3, .5); m.line([[14, 68], [44, 56], [56, 42], [67, 13]], 1, 3, .5); m.field(6, 76, 3.5, 1000); m.field(26, 74, 3.5, 1000); m.field(77, 6, 3.5, 1000); m.field(56, 7, 3.5, 1000); m.field(12, 12, 4, 1200); m.field(72, 72, 4, 1200); m.field(34, 50, 3, 1000); m.field(50, 34, 3, 1000); m.trees(18, 58, 4, .3); m.trees(64, 24, 4, .3); m.trees(40, 70, 6, .3); m.trees(42, 12, 6, .3); m.clear(15, 69, 7); m.clear(68, 14, 7); m.border(); }, extra: [['well', 32, 32], ['well', 50, 50], ['house', 30, 58], ['house', 52, 24], ['clinic', 14, 18], ['clinic', 68, 66], ['mill', 46, 54], ['mill', 38, 30]] },
];
AF.skirmish = (map, fac, foes) => ({
  id: map.id, title: map.title, theme: map.theme, size: map.size, seed: 5, map: map.map, free: 1, obj: [{ k: 'win', main: 1, t: 'Уничтожить базу противника' }],
  setup(g) {
    start(g, 6000, fac); const [a, b] = map.starts; const e = fac === 'L' ? 'T' : 'L'; g.addPlayer(1, { team: 1, fac: e, name: D.fac[e].name, money: 6000, ai: g.mkAI({ first: 300, every: 155, size: 4, max: 28, order: ['ref', 'bar', 'fac', 'mg', 'gun', 'radar', 'ref', 'aa', 'gun', 'fac', 'lab', 'air', 'mg', e === 'T' ? 'tmor' : 'trail', 'gun', 'aa', e === 'T' ? 'bell' : 'mirror', 'gun'] }) });
    for (const [o, [x, z], s] of [[0, a, -1], [1, b, 1]]) { const f = o ? e : fac; g.bld('yard', o, x, z, { now: 1 }); g.bld('power', o, x + (s < 0 ? -4 : 5), z, { now: 1 }); g.squad(o, x + 1 - s * 4, z - (s < 0 ? 3 : -6), f === 'L' ? { tank: 2, rifle: 4, jeep: 1 } : { crab: 2, rifle: 4, scorp: 1 }); if (o) g.pl(1).ai.plan.push(['power', x + 5, z]); }
    for (const [k, x, z] of map.extra) g.bld(k, 9, x, z, { now: 1 }); g.after(120, 'cr');
  },
  on: { cr(g) { if (g.S.crates.length < 3) { const r = g.rnd(), x = 6 + g.rnd() * (g.n - 12), z = 6 + g.rnd() * (g.n - 12); g.crate(x, z, r < .5 ? 1000 : r < .75 ? 'rank' : fac === 'L' ? 'tank' : 'crab'); } g.after(100, 'cr'); } },
  tick(g) { if (!left(g, 1)) { g.ok('win'); g.win(); } if (noBase(g)) g.lose('База уничтожена'); },
});
})();
