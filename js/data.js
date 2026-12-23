// Янтарный фронт: все данные баланса. L = Северная Лига, T = Медный Трон.
globalThis.AF = globalThis.AF || {};
AF.D = {
  fac: {
    L: { name: 'Северная Лига', col: 0x1f9e98, css: '#2cc0b6' },
    T: { name: 'Медный Трон', col: 0xb5432c, css: '#e2603f' },
  },
  // Оружие: d урон, cd перезарядка (с), r дальность, sp скорость снаряда (0 = мгновенно),
  // sl радиус взрыва, v множители: i пехота, v техника, b здания, a воздух
  w: {
    rifle:  { t: 'bullet', d: 9,  cd: .5, r: 4.6, sp: 0, v: { i: 1, v: .28, b: .22, a: .45 } },
    rocket: { t: 'rocket', d: 44, cd: 2.2, r: 5.8, sp: 9, v: { i: .25, v: 1, b: .6, a: 1.1 } },
    sniper: { t: 'bullet', d: 95, cd: 2.4, r: 9,  sp: 0, v: { i: 1, v: .08, b: .04 } },
    hero:   { t: 'hook',   d: 60, cd: .85, r: 6.6, sp: 0, v: { i: 2, v: .8, b: 1.5, a: .5 } },
    mg:     { t: 'bullet', d: 8,  cd: .2, r: 5.2, sp: 0, v: { i: 1, v: .3, b: .22, a: .6 } },
    cannon: { t: 'shell',  d: 38, cd: 1.5, r: 5.6, sp: 14, sl: .5, v: { i: .45, v: 1, b: .7 } },
    rail:   { t: 'rail',   d: 90, cd: 3.1, r: 8.6, sp: 0, v: { i: .6, v: 1, b: .6 } },
    hive:   { t: 'rocket', d: 26, cd: 4, n: 4, r: 10, min: 2.5, sp: 8, sl: 1.1, v: { i: .9, v: .8, b: 1.15, a: 1.3 } },
    swift:  { t: 'rocket', d: 28, cd: 1.1, r: 4.8, sp: 11, sl: .4, v: { i: .6, v: 1, b: .7 } },
    flame:  { t: 'flame',  d: 6.5, cd: .15, r: 2.8, sp: 0, sl: .8, v: { i: 1.5, v: .5, b: 1 } },
    crab:   { t: 'shell',  d: 41, cd: 1.65, r: 5.4, sp: 13, sl: .6, v: { i: .55, v: 1, b: .7 } },
    hammer: { t: 'shell',  d: 95, cd: 2.4, r: 6.2, sp: 12, sl: .9, v: { i: .6, v: 1, b: .9 } },
    mortar: { t: 'mortar', d: 95, cd: 5, r: 11.5, min: 3.5, sp: 7, sl: 1.7, v: { i: 1, v: .75, b: 1.25 } },
    locust: { t: 'bullet', d: 9,  cd: .18, r: 4.4, sp: 0, v: { i: 1, v: .5, b: .35, a: 1 } },
    lev:    { t: 'shell',  d: 110, cd: 1.7, r: 8, sp: 14, sl: 1.8, v: { i: 1, v: 1, b: 1, a: .8 } },
    tMg:    { t: 'bullet', d: 11, cd: .2, r: 6, sp: 0, v: { i: 1, v: .3, b: .2, a: .4 } },
    tCan:   { t: 'shell',  d: 62, cd: 1.5, r: 7, sp: 15, sl: .6, v: { i: .45, v: 1, b: .7 } },
    tAA:    { t: 'rocket', d: 40, cd: .9, r: 8.5, sp: 13, sl: .8, v: { a: 1.3 }, airOnly: 1 },
    tRail:  { t: 'rail',   d: 130, cd: 2.6, r: 9.5, sp: 0, v: { i: .8, v: 1, b: .8 } },
    tMor:   { t: 'mortar', d: 110, cd: 4.2, r: 12, min: 3, sp: 7, sl: 1.8, v: { i: 1, v: .8, b: 1 } },
  },
  u: {
    // пехота
    rifle:  { n: 'Стрелок', f: 'LT', c: 100, hp: 65, s: 1.55, sight: 6, w: 'rifle', cl: 'i', cat: 'inf', pre: ['bar'], d: 'Дешёвая пехота. Хороша в домах и против пехоты.' },
    at:     { n: 'Гранатомётчик', f: 'LT', c: 300, hp: 75, s: 1.35, sight: 6.5, w: 'rocket', cl: 'i', cat: 'inf', pre: ['bar'], d: 'Бьёт технику и авиацию.' },
    eng:    { n: 'Инженер', f: 'LT', c: 500, hp: 60, s: 1.4, sight: 5, cl: 'i', cat: 'inf', pre: ['bar'], d: 'Захватывает здания, чинит свои целиком.' },
    flamer: { n: 'Огнемётчик', f: 'T', c: 250, hp: 130, s: 1.4, sight: 5, w: 'flame', cl: 'i', cat: 'inf', pre: ['bar'], d: 'Выжигает пехоту и здания вплотную.' },
    sniper: { n: 'Снайпер', f: 'L', c: 600, hp: 60, s: 1.4, sight: 9, w: 'sniper', cl: 'i', cat: 'inf', pre: ['bar', 'radar'], d: 'Снимает пехоту одним выстрелом издалека.' },
    hero:   { n: 'Рысь', f: 'L', c: 1500, hp: 320, s: 1.9, sight: 8.5, w: 'hero', cl: 'i', cat: 'inf', pre: ['bar', 'lab'], one: 1, hero: 1, regen: 4, d: 'Гарпунщица. Невидима, пока стоит на месте.' },
    // техника Лиги
    jeep:   { n: 'Борзая', f: 'L', c: 500, hp: 190, s: 3.1, sight: 8, w: 'mg', cl: 'v', cat: 'veh', pre: ['fac'], tur: 1, d: 'Быстрый разведчик с пулемётом.' },
    tank:   { n: 'Бастион', f: 'L', c: 800, hp: 440, s: 1.9, sight: 6.5, w: 'cannon', cl: 'v', cat: 'veh', pre: ['fac'], tur: 1, crush: 1, d: 'Надёжный средний танк.' },
    rail:   { n: 'Молния', f: 'L', c: 1200, hp: 340, s: 1.7, sight: 8, w: 'rail', cl: 'v', cat: 'veh', pre: ['fac', 'radar'], d: 'Рельсовая пушка пробивает врагов насквозь.' },
    hive:   { n: 'Улей', f: 'L', c: 1100, hp: 250, s: 1.6, sight: 7, w: 'hive', cl: 'v', cat: 'veh', pre: ['fac', 'lab'], tur: 1, d: 'Залп ракет по земле и воздуху.' },
    mender: { n: 'Мастер', f: 'LT', c: 700, hp: 260, s: 1.9, sight: 5, heal: 22, cl: 'v', cat: 'veh', pre: ['fac', 'shop'], d: 'Сам чинит технику рядом.' },
    // техника Трона
    scorp:  { n: 'Саламандра', f: 'T', c: 600, hp: 300, s: 2.6, sight: 6.5, w: 'flame', cl: 'v', cat: 'veh', pre: ['fac'], tur: 1, d: 'Огнемётная машина. Гроза пехоты.' },
    crab:   { n: 'Краб', f: 'T', c: 900, hp: 500, s: 1.65, sight: 6.5, w: 'crab', cl: 'v', cat: 'veh', pre: ['fac'], tur: 1, crush: 1, legs: 1, d: 'Шагающий танк на шести ногах.' },
    mortar: { n: 'Мортира', f: 'T', c: 1000, hp: 240, s: 1.4, sight: 7, w: 'mortar', cl: 'v', cat: 'veh', pre: ['fac', 'radar'], d: 'Дальняя осадная артиллерия.' },
    hammer: { n: 'Молот', f: 'T', c: 1700, hp: 1050, s: 1.1, sight: 7, w: 'hammer', cl: 'v', cat: 'veh', pre: ['fac', 'lab'], tur: 1, crush: 1, regen: 5, d: 'Сверхтяжёлая машина. Медленная и страшная.' },
    // общее
    harv:   { n: 'Сборщик', f: 'LT', c: 1000, hp: 700, s: 1.55, sight: 5, cl: 'v', cat: 'veh', pre: ['fac', 'ref'], harv: 1, crush: 1, d: 'Сам ищет янтарь и отступает под огнём.' },
    mcv:    { n: 'Мобильный штаб', f: 'LT', c: 3000, hp: 1000, s: 1.2, sight: 7, cl: 'v', cat: 'veh', pre: ['fac', 'shop'], mcv: 1, crush: 1, d: 'Разворачивается в главный двор.' },
    // авиация
    swift:  { n: 'Стриж', f: 'L', c: 1000, hp: 270, s: 4, sight: 8, w: 'swift', cl: 'a', cat: 'veh', pre: ['air'], air: 1, d: 'Штурмовик. Обходит оборону по воздуху.' },
    locust: { n: 'Саранча', f: 'T', c: 800, hp: 210, s: 4.4, sight: 7, w: 'locust', cl: 'a', cat: 'veh', pre: ['air'], air: 1, d: 'Лёгкий истребитель пехоты и авиации.' },
    // только в сюжете
    truck:  { n: 'Янтаровоз', f: '', c: 900, hp: 380, s: 1.25, sight: 4, cl: 'v', cat: 'x', pre: [], d: 'Гружён янтарём.' },
    drag:   { n: 'Чёрный Краб', f: '', c: 2500, hp: 2600, s: 1.7, sight: 8, w: 'hammer', cl: 'v', cat: 'x', pre: [], tur: 1, crush: 1, legs: 1, hero: 1, regen: 16, d: 'Личная машина маршала Драга.' },
    lev:    { n: 'Левиафан', f: '', c: 9000, hp: 7500, s: .62, sight: 10, w: 'lev', cl: 'v', cat: 'x', pre: [], tur: 1, crush: 1, legs: 1, big: 1, d: 'Пробуждённая машина древних.' },
  },
  // pw энергия, w/h размер в клетках
  b: {
    yard:   { n: 'Главный двор', c: 3000, hp: 1700, w: 3, h: 3, pw: 0, sight: 8, cat: 'x', pre: [] },
    power:  { n: 'Электростанция', c: 600, hp: 550, w: 2, h: 2, pw: 100, sight: 5, cat: 'bld', pre: ['yard'], d: 'Вырабатывает электричество: +100. Без него база замирает.' },
    ref:    { n: 'Плавильня', c: 1800, hp: 1000, w: 3, h: 2, pw: -30, sight: 6, cat: 'bld', pre: ['power'], d: 'Переплавляет янтарь в деньги. Сборщик в комплекте.' },
    bar:    { n: 'Казармы', c: 500, hp: 650, w: 2, h: 2, pw: -10, sight: 6, cat: 'bld', pre: ['power'], d: 'Тренирует пехоту.' },
    fac:    { n: 'Завод', c: 1500, hp: 1100, w: 3, h: 2, pw: -25, sight: 6, cat: 'bld', pre: ['ref'], d: 'Собирает технику. Второй завод ускоряет сборку.' },
    radar:  { n: 'Радиостанция', c: 1000, hp: 650, w: 2, h: 2, pw: -40, sight: 11, cat: 'bld', pre: ['ref'], d: 'Включает карту и разведку, открывает новую технику.' },
    shop:   { n: 'Мастерская', c: 800, hp: 700, w: 2, h: 2, pw: -20, sight: 5, cat: 'bld', pre: ['fac'], d: 'Чинит технику рядом с собой.' },
    air:    { n: 'Аэродром', c: 1000, hp: 700, w: 3, h: 2, pw: -30, sight: 7, cat: 'bld', pre: ['radar'], d: 'Авиация и высадка десанта.' },
    react:  { n: 'Янтарный котёл', c: 1300, hp: 800, w: 2, h: 2, pw: 260, sight: 5, cat: 'bld', pre: ['radar'], d: 'Большая электростанция на янтаре: +260.' },
    lab:    { n: 'Лаборатория', c: 1800, hp: 750, w: 2, h: 2, pw: -80, sight: 6, cat: 'bld', pre: ['radar', 'fac'], d: 'Открывает лучшую технику и супероружие.' },
    mg:     { n: 'Пулемётное гнездо', c: 400, hp: 420, w: 1, h: 1, pw: -5, sight: 7, cat: 'def', pre: ['bar'], w2: 'tMg', d: 'Останавливает пехоту.' },
    gun:    { n: 'Орудийная башня', c: 750, hp: 620, w: 1, h: 1, pw: -15, sight: 8, cat: 'def', pre: ['fac'], w2: 'tCan', d: 'Останавливает технику.' },
    aa:     { n: 'Зенитка', c: 600, hp: 480, w: 1, h: 1, pw: -15, sight: 9, cat: 'def', pre: ['radar'], w2: 'tAA', d: 'Сбивает авиацию.' },
    trail:  { n: 'Рельсовая башня', f: 'L', c: 1500, hp: 700, w: 1, h: 1, pw: -60, sight: 10, cat: 'def', pre: ['lab'], w2: 'tRail', d: 'Пробивает строй насквозь. Любит энергию.' },
    tmor:   { n: 'Осадная башня', f: 'T', c: 1500, hp: 750, w: 1, h: 1, pw: -40, sight: 10, cat: 'def', pre: ['lab'], w2: 'tMor', d: 'Накрывает врага навесным огнём.' },
    mirror: { n: 'Солнечное зеркало', f: 'L', c: 4000, hp: 1100, w: 3, h: 3, pw: -120, sight: 6, cat: 'def', pre: ['lab'], one: 1, sup: 1, d: 'Супероружие: луч с неба выжигает всё под собой.' },
    bell:   { n: 'Колокол', f: 'T', c: 4000, hp: 1600, w: 3, h: 3, pw: -120, sight: 6, cat: 'def', pre: ['lab'], one: 1, sup: 1, d: 'Супероружие: звон расходится кольцами и рушит здания.' },
    // нейтральные
    house:  { n: 'Дом', c: 400, hp: 550, w: 2, h: 2, pw: 0, sight: 6, cat: 'x', pre: [], gar: 5, neu: 1 },
    mill:   { n: 'Башня', c: 400, hp: 700, w: 2, h: 2, pw: 0, sight: 8, cat: 'x', pre: [], gar: 6, neu: 1 },
    well:   { n: 'Янтарная скважина', c: 1200, hp: 800, w: 2, h: 2, pw: 0, sight: 6, cat: 'x', pre: [], neu: 1, tech: 1, d: 'Даёт 12 янтаря в секунду.' },
    clinic: { n: 'Госпиталь', c: 1200, hp: 800, w: 2, h: 2, pw: 0, sight: 6, cat: 'x', pre: [], neu: 1, tech: 1, d: 'Лечит всю вашу пехоту.' },
    beacon: { n: 'Маяк', c: 1500, hp: 1500, w: 2, h: 2, pw: 0, sight: 10, cat: 'x', pre: [], neu: 1, tech: 1 },
    citadel:{ n: 'Цитадель', c: 5000, hp: 3000, w: 3, h: 3, pw: 0, sight: 9, cat: 'x', pre: [], w2: 'tCan' },
    reson:  { n: 'Резонатор', c: 1500, hp: 1100, w: 2, h: 2, pw: 0, sight: 7, cat: 'x', pre: [] },
  },
  powers: {
    scan: { n: 'Разведка', need: 'radar', cd: 75 },
    para: { n: 'Десант', need: 'air', cd: 150 },
    sup:  { n: 'Супероружие', need: 'sup', cd: 270 },
  },
  // Арсенал: постоянные улучшения за звёзды
  ups: {
    funds: { n: 'Полный трюм', d: '+1500 янтаря в начале каждой миссии', c: 1 },
    harv:  { n: 'Горячие котлы', d: 'Сборщики на 30% быстрее', c: 2 },
    walls: { n: 'Железобетон', d: 'Здания на 25% прочнее', c: 1 },
    build: { n: 'Сменные бригады', d: 'Стройка и сборка на 20% быстрее', c: 2 },
    armor: { n: 'Наклонная броня', d: 'Техника на 15% прочнее', c: 2 },
    vet:   { n: 'Военная академия', d: 'Вся пехота выходит с первым рангом', c: 2 },
    med:   { n: 'Полевая починка', d: 'Техника сама медленно чинится', c: 3 },
    sup:   { n: 'Прямая связь', d: 'Разведка, десант и супероружие готовы на 30% быстрее', c: 3 },
  },
  diff: {
    0: { n: 'Лёгкая', inc: .6, hp: 1.25, wave: .6, gap: 1.35 },
    1: { n: 'Обычная', inc: 1, hp: 1, wave: 1, gap: 1 },
    2: { n: 'Тяжёлая', inc: 1.25, hp: 1, wave: 1.45, gap: .8 },
  },
};
// ---------- темп боя: юниты живут дольше, ходят и стреляют медленнее ----------
AF.D.pace = { hp: 2.2, bhp: 1.8, speed: .68, cd: 1.35, tcd: 1.1, shot: .7 };
{ const D = AF.D, P = D.pace;
  for (const k in D.u) { const u = D.u[k]; u.hp = Math.round(u.hp * P.hp / 5) * 5; u.s *= u.harv ? .85 : P.speed; if (k === 'drag') u.hp *= 1.35; if (u.regen) u.regen *= 1.6; if (u.heal) u.heal *= 1.6; }
  for (const k in D.b) D.b[k].hp = Math.round(D.b[k].hp * P.bhp / 10) * 10;
  for (const k in D.diff) D.diff[k].gap *= 1.45;
  for (const k in D.w) { const w = D.w[k]; w.cd *= /^t[A-Z]/.test(k) ? P.tcd : P.cd; if (w.sp) w.sp *= P.shot; }
}
