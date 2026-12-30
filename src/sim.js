// Règles du jeu. Ce fichier ne connaît ni le réseau ni l'affichage.
import { WORLD, PLAYER, ZOMBIES, ORBIT, DUCK, PALLET, DEADZONE, FIVES, GIANT, BONE, COPY, GHOST, BARRIER, FIRST_BOSS, moveCircle, through, clamp } from './shared.js';
import { BOSSES, BOSS_EVERY, FINAL, RARE, YETI, RARES, ORDER, lastBoss } from './bosses.js';
import { fire, moveDevices, moveBullets, deviceView } from './weapons.js';
import { UPGRADES, UP, MAX_WEAPONS, MAX_PASSIVES, isUltimate } from './upgrades.js';
import { JOBS, AURA } from './jobs.js';
import { allowed, startOf } from './arsenal.js';
import { frailty, stepStates, mend } from './gestes.js';
import { LEVELS, CDI } from './levels.js';
import { MAPS, DISC, OFFICE, TOUR, solids } from './maps.js';
import { HOP, footing, newHop, stepHop } from './hop.js';
import * as tour from './tour.js';
import { washView } from './laveur.js';
import { rolesOf, ROLE, GIFT, STYLE_TIME, half } from './styles.js';
import { newCold, openCold, stepCold, coldView, coldPlayer, heldFast, lured, scorch, tag, ICE } from './cold.js';
import { STATS, noStats } from './awards.js';
import { planRides, stepTraffic, carried, rideView } from './traffic.js';
import { planGags, stepGags, stepBelts, glide, slips, wrapped, gagView } from './gags.js';
import { openDice, stepDice, diceView } from './dice.js';
import { RELIC, LOOT_OF, stepRelics, hacked, relicsView } from './relics.js';
import { BELT } from './belts.js';
import { SPECIAL, openFight, closeFight, stepFight, fightActs, nextAttack, fightView, mood, soak, plant, bump, rareWave, HOURS } from './fights.js';
import { HELD } from './fight-kit.js';
import { BEAR, CLAWS } from './fights-caverne.js';
import { newAim, struck, strike, pace, FACING, blocked, openServers, stepServers, serversView } from './servers.js';
import { labelBlast, slick } from './fights-froid.js';
import { steering, sit, hurry, WHEEL } from './drive.js';
import { withDeck, openRoad, stepRoad, roadView, roadEdge, chase, onBed, moveOut, CROWD, FRAIL } from './road.js';
import { EVENT, DRILL, running, refuge, inFire, firstDelay, stepEvents, onGuard, eventView } from './events.js';

const WEAPON_KEYS = UPGRADES.filter(u => u.weapon).map(u => u.key);
const CELL = 40, GW = WORLD.w / CELL, GH = WORLD.h / CELL;
const MAX_ZOMBIES = 250;
const WAVE_TIME = 28, SPAWN_TIME = 18, REST_HEAL = 25;
// Donut : chance qu'un zombie en lâche un, soin rendu, nombre maximal au sol.
const DONUT = { chance: 0.02, heal: 30, max: 12, life: 60 };
// Un joueur à terre meurt au bout de DOWN_TIME secondes. Un boss battu peut donner une vie au groupe.
const DOWN_TIME = 60, LIFE_CHANCE = 0.5, SAFE_TIME = 2;
// Difficulté selon le nombre de joueurs en vie (de 1 à 8) : vie des zombies et des boss, et dégâts reçus.
const HEALTH = [0.52, 0.72, 0.98, 1.25, 1.45, 1.65, 1.85, 2.05];
const HARM = [0.55, 0.63, 0.75, 0.85, 0.95, 1, 1, 1];
// Fin de partie plus corsée, pour répondre aux pouvoirs ultimes : vie en plus selon la vague, et selon le rang du boss.
const LATE = { zombie: 0.038, boss: 0.16 };
// Canards présents en même temps, au plus : sans cela, un joueur seul et prudent finit submergé.
const FLOCK = n => 7 + 4 * n;
// Colis piégés de la Palette vivante : un joueur trop près déclenche une explosion annoncée au sol.
const TRAP = { every: 4.5, max: 24, life: 14, near: 42, r: 80, dmg: 16, fuse: 0.6 };
// Pouvoirs des bonus passifs au maximum : élan après un coup, part de vie rendue par seconde, coup triplé, aimant.
const RUSH = { time: 3, speed: 1.3 }, REGEN = 0.01, CRIT = { chance: 0.1, times: 3 }, MAGNET = 30;
// Équipement EPI : part des dégâts en moins ; Formation : expérience en plus ; Esprit d'équipe : vitesse, protection, et vie rendue en solo.
const EPI = 0.08, TRAINING = 0.1, SPIRIT = { speed: 0.3, safe: 5, solo: [0.4, 0.7, 1] };
const SPEECH = 4.5; // le choix d'une amélioration attend que la phrase du boss soit lue
const LINE = 6; // écart entre deux 5S, en points de la trace laissée par le premier
const PICK_TIME = 15, MAX_GEMS = 200;
// Arène : force des petits zombies, en équivalent de vagues, et expérience à réunir pour chaque pouvoir ultime.
const ARENA_WAVE = 9, ARENA_XP = 9;
export const REVIVE = { range: 65, time: 2.5 };

// Cases occupées par un obstacle, pour chaque carte.
const cells = obstacles => {
  const blocked = new Uint8Array(GW * GH);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const px = (x + 0.5) * CELL, py = (y + 0.5) * CELL;
    if (Math.hypot(px - obstacles.disc?.x, py - obstacles.disc?.y) > obstacles.disc?.r + 20 || obstacles.hull && !onBed(px, py) || obstacles.some(f => px > f.x - 12 && px < f.x + f.w + 12 && py > f.y - 12 && py < f.y + f.h + 12)) blocked[y * GW + x] = 1;
  }
  return blocked;
};
const BLOCKED = MAPS.map(m => cells(m.obstacles));
const cellOf = o => clamp((o.y / CELL) | 0, 0, GH - 1) * GW + clamp((o.x / CELL) | 0, 0, GW - 1);

export class Game {
  constructor(random = Math.random, map = 0) {
    this.random = random;
    this.map = map; // numéro dans MAPS
    this.hard = CDI; // numéro dans LEVELS
    this.players = new Map();
    this.phase = 'lobby'; // lobby | play | over
    this.nextId = 1;
    this.dist = new Uint16Array(GW * GH);
    this.scent = new Uint16Array(GW * GH); // chemin d'un boss vers un os
    this.clear();
  }

  clear() {
    this.zombies = []; this.bullets = []; this.gems = []; this.devices = []; this.rings = []; this.fx = []; this.donuts = [];
    this.lives = 0; this.gone = new Map(); this.tally = new Map(); this.board = null;
    this.shots = []; this.zones = []; this.traps = []; this.boss = null; this.fight = null; this.won = false;
    this.level = 1; this.xp = 0; this.pending = 0; this.choice = null; this.styles = null;
    this.wave = 0; this.rareAt = 0; this.sprint = 0; this.hush = 0; this.waveLeft = 0; this.toSpawn = 0; this.spawnIn = 0; this.spawnGap = 1;
    this.time = 0; this.flowIn = 0;
    this.event = null; this.eventIn = firstDelay(); this.eventBag = [];
    this.ride = null; this.rides = planRides(this.random, this.map); this.gag = null; this.gags = planGags(this.random); this.belt = { off: 0, speed: BELT.speed }; this.dice = null; this.relics = []; this.fallen = []; this.shut = null; this.cold = null; this.srv = null; this.tw = null; this.road = null;
  }

  get obstacles() { return withDeck(solids(this.map, this.fallen), this.road?.dock); }
  get arena() { return !!MAPS[this.map].arena; }
  get fps() { return !!MAPS[this.map].fps; } // vue à la première personne : chacun vise et tire lui-même
  get rules() { return LEVELS[this.hard]; }
  // Une allée est barrée par un rack tombé : [allée, rack].
  block(f) { this.fallen.push(f); this.shut = cells(this.obstacles); this.flowIn = 0; }
  get bones() { return this.fight ? this.zombies.filter(z => z.type === BONE && z.hp > 0) : []; }
  move(o, dx, dy, r) { if (this.tw) return tour.shove(this, o, dx, r); if (o.out) moveOut(o, dx, dy, r); else moveCircle(o, dx, dy, r, this.fps && o.view ? footing(this.obstacles, o.view.hop.h) : this.obstacles); }

  // Joueurs encore en vie, debout ou à terre : la difficulté dépend d'eux seuls.
  get team() { let n = 0; for (const p of this.players.values()) if (!p.dead) n++; return Math.max(1, n); }

  addPlayer(id, name, color, job = 0) {
    const p = { id, name, color, job, mx: 0, my: 0, kills: 0 };
    this.reset(p);
    this.players.set(id, p);
    // Arrivée en cours de partie : à côté d'un collègue, avec autant d'améliorations que l'équipe, tirées au sort.
    const buddy = this.phase === 'play' && [...this.players.values()].find(o => o.alive && o !== p);
    if (this.tw) tour.stand(this, p);
    if (buddy) { p.x = buddy.x; p.y = buddy.y; p.safe = this.time + SAFE_TIME; }
    if (this.phase === 'play' && this.arena) { if (this.styles) this.styles.wait.add(id); else this.equip(p, (id - 1) % 4); }
    if (this.phase === 'play' && !this.styles) for (let i = 1; i < this.level; i++) this.apply(p, this.offer(p)[0]);
    // Se reconnecter ne redonne pas de vie : on revient dans l'état où l'on était parti.
    const left = this.gone.get(name);
    if (left) { this.gone.delete(name); Object.assign(p, left); }
    const [kills, stats, gold, up, relic, role] = this.tally.get(name) ?? [0, noStats(), null];
    if (up && this.arena && !this.styles) { p.role = role; this.restore(p, up); } // il retrouve le style qu'il avait choisi
    p.kills = kills; p.stats = stats; p.gold = gold; p.relic = relic ?? 0; this.tally.delete(name);
    return p;
  }

  removePlayer(id) {
    const q = this.players.get(id);
    if (q && this.phase === 'play') this.tally.set(q.name, [q.kills, q.stats, q.gold, this.arena && !this.styles && q.up, q.relic, q.role]); // son bilan et son objet unique l'attendent s'il revient
    if (q && !q.alive && this.phase === 'play') this.gone.set(q.name, { x: q.x, y: q.y, hp: 0, alive: false, dead: q.dead, down: q.down });
    this.players.delete(id); this.choice?.offers.delete(id); this.styles?.wait.delete(id); if (!this.players.size) { this.phase = 'lobby'; this.clear(); } }

  reset(p) {
    p.up = new Array(UPGRADES.length).fill(0); const first = startOf(p.job, this.map); p.up[UP[first.key]] = first.level;
    p.view = newAim(); if (this.fps) p.up[UP.gun] ||= 1; // de quoi viser, quel que soit le métier
    p.role = -1; p.cd = {}; p.again = {}; p.cover = p.tapeAt = null; p.scoots = []; p.iceAt = 0; p.beams = []; p.rush = p.magnet = p.deep = 0; p.fast = p.free = false; p.boost = 1; p.guard = 0; p.second = false; p.jam = false; p.wrap = p.wrapRest = 0; p.gold = null; p.relic = 0; p.legs = tour.newLegs(); p.lift = p.j = false; p.blind = 0; p.cold = newCold(); p.windy = p.sticky = false; p.held = p.warp = p.swept = 0; p.heldAs = 0; p.frost = 0; p.vx = p.vy = 0; p.maxHp = PLAYER.hp * (JOBS[p.job].hp ?? 1); p.kills = 0; p.stats = noStats();
    this.place(p);
  }

  place(p) {
    const a = this.random() * Math.PI * 2;
    p.x = WORLD.w / 2 + Math.cos(a) * 220; p.y = WORLD.h / 2 + Math.sin(a) * 160;
    this.move(p, 0, 0, PLAYER.r);
    p.hp = p.maxHp; p.alive = true; p.dead = false; p.down = DOWN_TIME; p.safe = 0; p.aim = 0; p.revive = 0;
  }

  // jump et swap : touches Espace et E, sur les cartes qui s'en servent.
  setInput(id, x, y, jump, swap) {
    const p = this.players.get(id);
    if (!p || !Number.isFinite(x) || !Number.isFinite(y)) return;
    if (this.tw) { p.mx = clamp(x, -1, 1); p.my = clamp(y, -1, 1); p.j = jump === true || jump === 1; return; }
    if (this.road && this.phase === 'play' && steering(this, p, x, y, jump === true || jump === 1, swap === true || swap === 1)) return;
    const len = Math.hypot(x, y);
    p.mx = len > 1 ? x / len : x; p.my = len > 1 ? y / len : y;
  }

  // Regard et gâchette d'un joueur, sur les cartes à la première personne.
  setAim(id, a, fire, leap) {
    const p = this.players.get(id); if (!p || !Number.isFinite(a)) return;
    p.aim = Math.atan2(Math.sin(a), Math.cos(a)); p.view.fire = fire === true || fire === 1;
    if (Number.isInteger(leap) && leap !== p.view.leap) { if (p.view.leap >= 0) p.view.hop.buf = HOP.early; p.view.leap = Math.max(0, leap); } // un appui de plus : il saute
  }

  start() {
    if (this.phase === 'play' || !this.players.size) return;
    this.clear(); this.cold = openCold(this.map); this.srv = openServers(this); this.road = openRoad(this.map);
    for (const p of this.players.values()) this.reset(p);
    if (this.map === TOUR) tour.openTower(this);
    if (this.road && this.players.size === 1) sit(this, [...this.players.values()][0]); // seul, on démarre au volant
    this.phase = 'play';
    if (this.arena) this.styles = { left: this.players.size > 1 ? STYLE_TIME.team : STYLE_TIME.solo, wait: new Set(this.players.keys()) }; else this.nextWave();
  }

  // --- Arène : chacun choisit son style de jeu, puis le boss arrive. Pas de vagues.
  dress(id, style) {
    const p = this.players.get(id); if (!p || !this.styles?.wait.has(id) || !Number.isInteger(style) || !rolesOf(this.map)[style]) return;
    this.equip(p, style); this.styles.wait.delete(id);
  }

  equip(p, role) { p.role = role; const gear = rolesOf(this.map)[role].gear, up = new Array(UPGRADES.length).fill(0); for (const i of gear) up[i] = half(i); this.restore(p, up); }

  restore(p, up) { p.up = [...up]; p.maxHp = PLAYER.hp * (JOBS[p.job].hp ?? 1) + 25 * up[UP.health]; if (p.alive) p.hp = p.maxHp; }

  stepStyles(dt) {
    const s = this.styles; s.left -= dt; if (s.left <= 0) for (const id of [...s.wait]) this.dress(id, (id - 1) % 4);
    if (s.wait.size) return;
    this.styles = null; this.wave = ARENA_WAVE; this.bossDue = lastBoss(this.map); this.eventIn = Infinity; this.rides = []; this.gags = [];
    this.spawnBoss([...this.players.values()]);
  }

  // onward : on arrive à l'étage suivant de la tour.
  nextWave(onward = false) {
    if (this.tw && !onward && this.wave && this.wave % tour.STOREY === 0) {
      if (this.wave < tour.STAGES.length * tour.STOREY) return this.tw.exit > 0 ? undefined : tour.leaveStage(this);
      if (!ORDER[this.map].length) { this.won = true; this.phase = 'over'; this.zombies = []; this.bullets = []; this.devices = []; return; } // en attendant ses boss : le toit tenu jusqu'au bout
    }
    this.wave++;
    this.waveLeft = WAVE_TIME;
    this.toSpawn = Math.round((8 + 5 * this.wave) * (0.45 + 0.55 * this.team));
    if (this.wave === 4) this.rareAt = rareWave(this.random, this.map);
    const n = this.wave / BOSS_EVERY - 1;
    this.bossDue = Number.isInteger(n) && n <= FINAL ? ORDER[this.map][n] ?? -1 : this.wave === this.rareAt ? RARES[this.map] : -1;
    if (this.fps) this.toSpawn = Math.round(this.toSpawn * FACING.crowd); // on ne voit que devant soi
    if (this.tw) this.toSpawn = Math.round(this.toSpawn * tour.CROWD[Math.min(this.team, tour.CROWD.length) - 1]); // tous convergent par deux échelles
    if (this.road) this.toSpawn = Math.round(this.toSpawn * CROWD(this.team, this.bossDue >= 0));
    if (this.bossDue >= 0) this.toSpawn = Math.ceil(this.toSpawn / 2);
    this.spawnGap = SPAWN_TIME / this.toSpawn;
    this.spawnIn = 0; if (this.tw) tour.towerWave(this);
    for (const g of this.gems) if (!g.count) g.fly = true; // les post-it oubliés rejoignent l'équipe
    // Entre deux vagues : soin partiel pour ceux qui sont debout.
    for (const p of this.players.values()) {
      if (p.alive) p.hp = Math.min(p.maxHp, p.hp + REST_HEAL);
    }
  }

  step(dt) {
    if (this.phase === 'over') return;
    if (this.choice) return this.stepChoice(dt);
    if (this.dice) return stepDice(this, dt);
    if (this.styles) return this.stepStyles(dt);
    if (this.tw && tour.riding(this, dt)) return;
    const alive = [], bones = this.bones;
    if (this.tw) { tour.towerMove(this, dt, p => { p.fast = p.rush > this.time; return speedOf(p); }, p => isUltimate(p, 'shoes')); for (const p of this.players.values()) if (p.alive) alive.push(p); }
    else for (const p of this.players.values()) if (p.alive) {
      p.fast = p.rush > this.time; p.free = this.sprint > this.time;
      const ghost = isUltimate(p, 'shoes'), speed = speedOf(p), [dx, dy] = glide(this, p, p.mx * speed, p.my * speed, dt);
      if (this.fps) stepHop(p.view.hop, p, this.obstacles, dt, p.held > this.time);
      const high = this.fps && p.view.hop.h > 0; // au-dessus d'un meuble bas
      moveCircle(p, dx, dy, PLAYER.r, ghost ? through(this.obstacles) : high ? footing(this.obstacles, p.view.hop.h) : this.obstacles);
      if (!ghost && bones.length) bump(p, PLAYER.r, bones, (...a) => this.move(...a));
      p.deep = (ghost || high ? depth(p, this.obstacles) : 0) + (high && p.view.hop.on ? 24 : 0); // perché sur un meuble : attrapé par les pieds, d'où que vienne le zombie
      alive.push(p);
    }
    if (this.phase !== 'play') return;
    this.time += dt;
    if (!alive.length) {
      // Plus personne debout : une vie de réserve peut encore sauver la partie.
      const p = [...this.players.values()].sort((a, b) => a.dead - b.dead)[0];
      if (this.players.size === 1 && p.up[UP.spirit] && !p.second) this.riseAlone(p); else if (this.lives > 0) this.useLife(p); else this.phase = 'over';
      return;
    }

    if (!this.arena) stepEvents(this, alive, dt, UP, WEAPON_KEYS);
    const rest = this.arena || running(this, EVENT.coffee); // pause café : la vague entière attend. L'arène n'a pas de vagues
    if (!rest) { this.waveLeft -= this.road && !this.boss ? dt * hurry(this.road) : dt; this.spawnIn -= dt; }
    while (!rest && this.toSpawn > 0 && this.spawnIn <= 0) {
      this.spawnIn += this.spawnGap; this.toSpawn--;
      if (this.zombies.length < MAX_ZOMBIES) this.spawn(alive);
    }
    if (this.bossDue >= 0) this.spawnBoss(alive);
    if (this.arena) { /* seul le boss décide */ } else if (this.boss) {
      // La vague dure tant que le boss est debout, avec des renforts réguliers.
      if (this.waveLeft <= 0) { this.waveLeft = 8; this.toSpawn = Math.round((2 + 1.4 * this.team) * (this.road ? CROWD(this.team, true) : 1)); this.spawnGap = 0.5; this.spawnIn = 0; }
    } else if (!rest && !running(this, EVENT.drill) && (this.waveLeft <= 0 || (!this.toSpawn && !this.zombies.length))) this.nextWave();
    if (this.phase === 'over') return; // dernière vague tenue

    this.flowIn -= dt;
    if (this.flowIn <= 0 && !this.tw) { this.flowIn = 0.2; this.flow(alive); }
    this.motivate(alive);
    this.perks(alive, dt);
    fire(this, alive.filter(p => !(p.cold.ice > 0 || p.held > this.time && (p.heldAs === HELD.eaten || p.heldAs === HELD.frozen))), dt);
    stepRelics(this, alive, dt);
    if (this.tw) { tour.stepTower(this, alive, dt); if (this.tw.ride > 0) return; }
    this.moveZombies(alive, dt);
    stepFight(this, alive, dt);
    stepBelts(this, alive, dt);
    stepGags(this, alive, dt);
    stepCold(this, alive, dt);
    stepServers(this, alive, dt);
    stepRoad(this, alive, dt);
    stepTraffic(this, alive, dt);
    moveBullets(this, dt);
    this.moveHazards(alive, dt);
    moveDevices(this, alive, dt);
    stepStates(this, dt);
    for (const p of alive) if (p.role === ROLE.support) for (const q of alive) if (q !== p && Math.hypot(q.x - p.x, q.y - p.y) < GIFT.near) mend(this, q, GIFT.heal * dt);
    if (this.boss?.hp <= 0) this.bossDown();
    if (this.phase === 'over') return;
    this.zombies = this.zombies.filter(z => z.hp > 0);
    this.collect(alive, dt);
    this.rescue(dt);
    if (this.pending > 0 && this.time >= this.hush) this.openChoice();
  }

  // Bonus passifs au maximum qui agissent tout seuls : la Mutuelle soigne, le Badge attire les post-it.
  perks(alive, dt) {
    for (const p of alive) {
      if (!p.alive) continue;
      if (isUltimate(p, 'health')) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * REGEN * dt);
      if (!isUltimate(p, 'badge') || (p.magnet = (p.magnet ?? 0) - dt) > 0) continue;
      p.magnet = MAGNET;
      for (const g of this.gems) if (!g.count) g.fly = true;
    }
  }

  // Le manager motive ses collègues proches. S'il ne reste que lui, il se motive tout seul.
  motivate(alive) {
    const bosses = alive.filter(p => JOBS[p.job].aura), jammers = this.zombies.filter(z => ZOMBIES[z.type].jam);
    for (const p of alive) {
      p.jam = jammers.some(z => Math.hypot(z.x - p.x, z.y - p.y) < ZOMBIES[z.type].jam);
      const m = bosses.find(m => m === p ? this.team === 1 : Math.hypot(m.x - p.x, m.y - p.y) < AURA);
      p.boost = m ? JOBS[m.job].aura : 1;
    }
  }

  spawn(alive) {
    const pool = ZOMBIES.filter(t => t.from <= this.wave);
    let pick = this.random() * pool.reduce((s, t) => s + t.weight, 0), type = pool[0];
    for (const t of pool) { if ((pick -= t.weight) <= 0) { type = t; break; } }
    // Au plus deux zones blanches et une équipe de 5S à la fois, pour que l'écran reste lisible.
    const kind = ZOMBIES.indexOf(type), there = this.zombies.filter(z => z.type === kind).length;
    if ((kind === DEADZONE && there > 1) || (kind === FIVES && there)) type = pool[0];
    const at = this.edge(alive), n = type.group ?? 1, squad = type.group && kind === FIVES ? { line: [], trail: [] } : null;
    for (let i = 0; i < n; i++) {
      const z = this.add(ZOMBIES.indexOf(type), n > 1 && !squad ? this.beside(at, 30) : { ...at });
      if (squad && z) { z.squad = squad; z.s = i; z.bag = 0; squad.line.push(z); }
    }
    this.toSpawn = Math.max(0, this.toSpawn - n + 1); // un groupe compte pour tous ses membres
  }

  // Un point au bord de la salle, loin des joueurs.
  edge(alive, m = 30) {
    if (this.road) return roadEdge(this);
    if (this.arena) return { x: DISC.x, y: DISC.y - DISC.r + m + 60 };
    if (this.tw) return tour.entrance(this, alive);
    let best = null, bestD = -1;
    for (let i = 0; i < 8 || !best; i++) {
      const s = this.random() * 2 * (WORLD.w + WORLD.h);
      const c = s < WORLD.w ? { x: s, y: m } : s < 2 * WORLD.w ? { x: s - WORLD.w, y: WORLD.h - m }
        : s < 2 * WORLD.w + WORLD.h ? { x: m, y: s - 2 * WORLD.w } : { x: WORLD.w - m, y: s - 2 * WORLD.w - WORLD.h };
      if (this.srv && blocked(c.x, c.y, this.obstacles, m)) continue; // pas dans un climatiseur, le long du mur
      let d = Math.min(...alive.map(p => Math.hypot(p.x - c.x, p.y - c.y)));
      if (this.fps) { const p = nearest(c, alive, Infinity); d = Math.min(d, 900) + FACING.front * Math.cos(Math.atan2(c.y - p.y, c.x - p.x) - p.aim); if (d > bestD || !best) { best = c; bestD = d; } continue; } // plutôt devant que dans le dos
      if (d > bestD) { best = c; bestD = d; }
      if (d > 600) break;
    }
    return best;
  }

  add(type, at) {
    if (this.zombies.length >= MAX_ZOMBIES) return;
    const hp = ZOMBIES[type].hp * (1 + 0.1 * (this.wave - 1) + LATE.zombie * (this.wave - 1) ** 2) * HEALTH[this.team - 1] * this.rules.health * (MAPS[this.map].tough ?? 1);
    const z = { id: this.nextId++, type, x: at.x, y: at.y, hp, max: hp, cool: 0 };
    if (this.road && !onBed(z.x, z.y)) z.out = true; // il court sur la route
    this.zombies.push(z);
    return z;
  }

  // --- Boss ------------------------------------------------------------------
  spawnBoss(alive) {
    const n = this.bossDue, type = FIRST_BOSS + n, at = this.edge(alive, 60), rank = ORDER[this.map].indexOf(n);
    // Un boss rare n'a pas de rang : sa vie se situe entre celles des boss d'avant et d'après.
    const k = clamp(this.wave / BOSS_EVERY - 1, 0, FINAL), low = k | 0, order = ORDER[this.map].length > 1 ? ORDER[this.map] : ORDER[OFFICE], life = i => BOSSES[order[i] ?? ORDER[0][i]].hp, base = rank < 0 ? life(low) + (life(Math.min(FINAL, low + 1)) - life(low)) * (k - low) : BOSSES[n].hp;
    const hp = base * (0.35 + 0.65 * this.team) * HEALTH[this.team - 1] * this.rules.health * (1 + LATE.boss * (rank < 0 ? k : rank)) * (this.road ? FRAIL(this.team, rank < 0) : 1);
    this.boss = { id: this.nextId++, type, x: at.x, y: at.y, hp, max: hp, cool: 0, next: 3, step: 0, warn: 0, dash: 0 };
    this.zombies.push(this.boss);
    this.bossDue = -1; this.hush = this.time + SPEECH;
    openFight(this);
  }

  // Il se bat comme un boss, sans en être un : les vagues continuent et la barre de boss reste libre.
  spawnGiant(alive) {
    if (this.zombies.length >= MAX_ZOMBIES) this.zombies.pop();
    Object.assign(this.add(GIANT, this.edge(alive, 60)), { next: 3, step: 0, warn: 0, dash: 0 });
  }

  bossDown() {
    const b = this.boss, last = b.type === FIRST_BOSS + lastBoss(this.map);
    if (b.type === FIRST_BOSS + BEAR) this.tamed = true; // l'arène de son maître s'ouvre (room.js)
    if (b.type === FIRST_BOSS + RARE) this.sprint = this.time + HOURS.reward; // plus d'heures à déclarer : toute l'équipe court plus vite
    if (b.type === FIRST_BOSS + YETI && this.cold) { this.cold.spare = this.time + 60; for (const p of this.players.values()) p.cold.bat = 1; } // batteries pleines pendant une minute
    closeFight(this); this.boss = null; this.shots = []; this.zones = []; this.traps = [];
    if (last) { this.won = true; this.phase = 'over'; this.zombies = []; this.bullets = []; this.devices = []; return; }
    // Butin : de quoi gagner environ un niveau, et du répit avant la vague suivante.
    const v = Math.ceil(this.xpNeeded() / 10);
    for (let i = 0; i < 10; i++) this.gems.push({ id: this.nextId++, x: b.x + Math.cos(i * 0.63) * 45, y: b.y + Math.sin(i * 0.63) * 45, v });
    for (const p of this.players.values()) if (p.alive) p.hp = p.maxHp;
    if (LOOT_OF[b.type]) openDice(this, LOOT_OF[b.type]);
    if (this.random() < LIFE_CHANCE) {
      this.lives++;
      this.fx.push(['+', 0]);
      const dead = [...this.players.values()].find(p => p.dead);
      if (dead) this.useLife(dead);
    }
    this.toSpawn = 0; this.waveLeft = 6; this.hush = this.time + SPEECH;
  }

  bossActs(z, p, dt) {
    const t = ZOMBIES[z.type], own = fightActs(this, z, dt, p);
    if (own !== undefined) return own;
    if (z.warn > 0) { z.warn -= dt; if (z.warn <= 0) z.dash = 0.75; return true; }
    if (z.dash > 0) { z.dash -= dt; this.move(z, Math.cos(z.a) * 520 * dt, Math.sin(z.a) * 520 * dt, t.r); return true; }
    z.next -= dt;
    if (z.next > 0) return false;
    const [name, delay] = nextAttack(this, z);
    z.next = delay / (z.quick ?? 1);
    const aim = Math.atan2(p.y - z.y, p.x - z.x), n = this.team;
    const shoot = (a, speed) => this.shots.push({ id: this.nextId++, x: z.x, y: z.y, a, speed, kind: z.type === GHOST ? z.s : t.shot, life: 4, dmg: t.dmg * 0.5 });
    SPECIAL[name]?.(this, z, p);
    if (name === 'fan') for (let i = -2; i <= 2; i++) shoot(aim + i * 0.22, 270);
    if (name === 'ring') for (let i = 0; i < 14; i++) shoot(aim + (i + 0.5) * Math.PI / 7, 215);
    if (name === 'ducks') for (let i = 0, room = FLOCK(n) - this.zombies.filter(o => o.type === DUCK && o.hp > 0).length; i < Math.min(3 + 2 * n, room); i++) this.add(DUCK, this.beside(z, 60));
    if (name === 'summon') for (let i = 0; i < 4 + 2 * n; i++) this.add(i % 4 ? 0 : 1, this.beside(z, 90));
    if (name === 'dash') { z.a = aim; z.warn = 0.7; }
    if (name === 'blink') { const at = this.beside(p, 340); z.x = at.x; z.y = at.y; this.rings.push([Math.round(z.x), Math.round(z.y), 90, 1]); }
    if (name === 'zones') for (const q of this.players.values()) if (q.alive) {
      this.zones.push({ id: this.nextId++, x: q.x, y: q.y, r: 85, left: 1.3, dmg: t.dmg });
      if (this.random() < 0.5) this.zones.push({ id: this.nextId++, x: q.x + (this.random() - 0.5) * 320, y: q.y + (this.random() - 0.5) * 320, r: 85, left: 1.6, dmg: t.dmg });
    }
    return false;
  }

  beside(o, d) {
    if (this.tw) return { x: clamp(o.x + (this.random() - 0.5) * 2 * d, tour.SIDE.l - 40, tour.SIDE.r + 40), y: o.y };
    const a = this.random() * Math.PI * 2, at = { x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d };
    this.move(at, 0, 0, 40);
    return at;
  }

  // o : d'où vient le coup, s'il a un endroit.
  hurt(p, dmg, o) {
    if (o) { p.view.hurts = (p.view.hurts + 1) % 1000; p.view.from = Math.atan2(o.y - p.y, o.x - p.x); }
    if (tour.sheltered(this, p)) dmg *= tour.LIFT.harm; // à l'abri dans l'ascenseur
    if (this.road?.driver === p.id) dmg *= WHEEL.harm; // calé contre la cabine, il ne peut pas esquiver
    if (p.cold.ice > 0) dmg *= ICE.harm; // la glace protège un peu
    if (p.safe <= this.time && isUltimate(p, 'shoes')) p.rush = this.time + RUSH.time;
    // EPI au maximum : le premier coup de chaque vague ne fait rien.
    if (isUltimate(p, 'epi') && p.guard !== this.wave && p.safe <= this.time) { p.guard = this.wave; this.fx.push(['ep', Math.round(p.x), Math.round(p.y)]); return; }
    this.lose(p, dmg * (p.role === ROLE.brawler ? GIFT.tough : 1) * (p.cover?.until > this.time ? p.cover.k : 1) * (1 - EPI * p.up[UP.epi]) * this.rules.harm * HARM[this.team - 1] * (MAPS[this.map].harm ?? 1));
  }

  // Retire de la vie telle quelle, sans tenir compte de la difficulté.
  lose(p, loss) {
    if (p.safe > this.time) return;
    p.stats.taken += Math.min(p.hp, loss);
    p.hp -= loss;
    if (p.hp <= 0) { p.stats.downs++; p.hp = 0; p.alive = false; p.down = DOWN_TIME; p.revive = 0; p.deep = 0; if (this.fps) p.view.hop = newHop(); this.move(p, 0, 0, PLAYER.r); } // tombé dans un meuble : on le remet à côté, pour qu'on puisse le relever
  }

  // Projectiles des boss, colis piégés et zones annoncées au sol.
  moveHazards(alive, dt) {
    this.traps = this.traps.filter(t => {
      if ((t.arm -= dt) > 0) return true;
      if ((t.life -= dt) <= 0) return false;
      if (!alive.some(p => p.alive && Math.hypot(p.x - t.x, p.y - t.y) < TRAP.near)) return true;
      this.zones.push({ id: this.nextId++, x: t.x, y: t.y, r: TRAP.r, left: TRAP.fuse, dmg: TRAP.dmg });
      return false;
    });
    this.shots = this.shots.filter(s => {
      s.x += Math.cos(s.a) * s.speed * dt; s.y += Math.sin(s.a) * s.speed * dt;
      if ((s.life -= dt) <= 0) return false;
      if (s.bounce >= 0) this.bounce(s);
      const p = alive.find(q => q.alive && Math.hypot(q.x - s.x, q.y - s.y) < PLAYER.r + 9);
      if (p) { this.hurt(p, s.dmg, { x: s.x - Math.cos(s.a) * 60, y: s.y - Math.sin(s.a) * 60 }); if (s.tag) tag(this, p); if (s.frost) p.frost = Math.min(0.99, p.frost + s.frost); }
      return !p;
    });
    this.zones = this.zones.filter(q => {
      if (q.on?.hp > 0) { q.x = q.on.x; q.y = q.on.y; } // collée : elle suit son porteur
      if ((q.left -= dt) > 0) return true;
      if (q.blast) { labelBlast(this, q); return false; }
      for (const p of alive) if (p.alive && Math.hypot(p.x - q.x, p.y - q.y) < q.r + 6) this.hurt(p, q.dmg, q);
      if (q.bone) plant(this, q);
      if (q.burn) scorch(this, q);
      this.rings.push([Math.round(q.x), Math.round(q.y), q.r, 1]);
      return false;
    });
  }

  // Un poisson congelé rebondit sur les murs et les meubles, un nombre limité de fois.
  bounce(s) {
    const r = 12, wall = (x, y) => x < r || y < r || x > WORLD.w - r || y > WORLD.h - r || this.obstacles.some(f => x > f.x - r && x < f.x + f.w + r && y > f.y - r && y < f.y + f.h + r);
    if (!wall(s.x, s.y)) { s.px = s.x; s.py = s.y; return; }
    if (s.px === undefined) return; // lancé depuis un meuble : il en sort d'abord
    if (s.bounce-- <= 0) { s.life = 0; return; }
    const dx = Math.cos(s.a) * (wall(s.x, s.py) ? -1 : 1), dy = Math.sin(s.a) * (wall(s.px, s.y) ? -1 : 1);
    s.a = dx === Math.cos(s.a) && dy === Math.sin(s.a) ? s.a + Math.PI : Math.atan2(dy, dx); s.x = s.px; s.y = s.py;
  }

  // Distance de chaque case au joueur le plus proche, pour contourner les bureaux.
  flow(alive, out = this.dist) {
    const d = out.fill(65535), blocked = this.shut ?? BLOCKED[this.map], queue = [];
    for (const p of alive) {
      const c = cellOf(p); d[c] = 0;
      if (!blocked[c]) { queue.push(c); continue; }
      // Joueur dans un meuble : les zombies visent les cases libres les plus proches de lui.
      const px = c % GW, py = (c / GW) | 0;
      for (let r = 1, found = false; r < 8 && !found; r++) for (let y = Math.max(0, py - r); y <= Math.min(GH - 1, py + r); y++) for (let x = Math.max(0, px - r); x <= Math.min(GW - 1, px + r); x++) {
        const k = y * GW + x;
        if (Math.max(Math.abs(x - px), Math.abs(y - py)) === r && !blocked[k]) { d[k] = Math.min(d[k], 1); queue.push(k); found = true; }
      }
    }
    for (let i = 0; i < queue.length; i++) {
      const c = queue[i], x = c % GW, y = (c / GW) | 0, n = d[c] + 1;
      if (x > 0) visit(c - 1); if (x < GW - 1) visit(c + 1);
      if (y > 0) visit(c - GW); if (y < GH - 1) visit(c + GW);
      function visit(k) { if (!blocked[k] && d[k] > n) { d[k] = n; queue.push(k); } }
    }
  }

  // --- Niveaux ---------------------------------------------------------------
  xpNeeded() { if (this.arena) return Math.round(ARENA_XP * (0.4 + 0.6 * this.team)); return Math.round((6 + 5 * this.level) * (0.4 + 0.6 * this.team)); }

  offer(p) {
    const held = weapon => UPGRADES.filter((u, i) => i !== UP.snack && !!u.weapon === weapon && p.up[i]).length, room = { true: held(true) < MAX_WEAPONS + (this.fps ? 1 : 0), false: held(false) < MAX_PASSIVES };
    const count = isUltimate(p, 'training') ? 4 : 3;
    if (this.arena && p.role >= 0) { const next = rolesOf(this.map)[p.role].path.filter(i => p.up[i] < UPGRADES[i].max).slice(0, count); if (next.length < count) next.push(UP.snack); return next; } // le chemin du rôle, dans l'ordre
    const pool = UPGRADES.map((_, i) => i).filter(i => i !== UP.snack && p.up[i] < UPGRADES[i].max && (p.up[i] || !this.arena && room[!!UPGRADES[i].weapon] && allowed(i, this.map)));
    // Ses propres armes sortent plus souvent que les nouvelles, sinon on ne pourrait rien améliorer.
    const weight = i => p.up[i] && UPGRADES[i].weapon ? 4 : UPGRADES[i].weapon ? 1 : p.up[i] ? 2 : 0.75;
    const out = [];
    while (out.length < count && pool.length) {
      let pick = this.random() * pool.reduce((n, i) => n + weight(i), 0), at = 0;
      while (at < pool.length - 1 && (pick -= weight(pool[at])) > 0) at++;
      out.push(pool.splice(at, 1)[0]);
    }
    if (out.length < count) out.push(UP.snack);
    return out;
  }

  // Le jeu se met en pause pour tous pendant que chacun choisit.
  openChoice() {
    this.pending--;
    this.choice = { left: PICK_TIME, offers: new Map([...this.players.values()].map(p => [p.id, this.offer(p)])) };
  }

  stepChoice(dt) {
    const c = this.choice;
    c.left -= dt;
    if (c.left <= 0) for (const id of [...c.offers.keys()]) this.pick(id, 0);
    if (!c.offers.size) { this.choice = null; if (this.pending > 0) this.openChoice(); }
  }

  pick(id, n) {
    const p = this.players.get(id), offers = this.choice?.offers.get(id);
    if (!p || !offers || !Number.isInteger(n) || n < 0 || n >= offers.length) return;
    this.choice.offers.delete(id);
    this.apply(p, offers[n]);
  }

  apply(p, i) {
    if (this.arena && i !== UP.snack && p.up[i] < UPGRADES[i].max - 1) { p.up[i]++; if (i === UP.health) { p.maxHp += 25; if (p.alive) p.hp += 25; } return this.apply(p, i); } // dans l'arène, chaque choix mène droit au pouvoir ultime
    p.up[i]++;
    if (i === UP.health) { p.maxHp += 25; if (p.alive) p.hp += 25; }
    if (i === UP.snack && p.alive) p.hp = Math.min(p.maxHp, p.hp + 40);
  }

  collect(alive, dt) {
    // Un joueur en pleine forme laisse le donut au sol pour un collègue blessé.
    this.donuts = this.donuts.filter(o => {
      if ((o.life -= dt) <= 0) return false;
      const p = nearest(o, alive.filter(q => q.alive && q.hp < q.maxHp), 34);
      if (!p) return true;
      p.hp = Math.min(p.maxHp, p.hp + DONUT.heal); p.stats.donuts++;
      this.fx.push(['h', Math.round(p.x), Math.round(p.y), DONUT.heal]);
      return false;
    });
    this.gems = this.gems.filter(g => {
      const p = nearest(g, alive, Infinity);
      if (!p) return true;
      const d = Math.hypot(p.x - g.x, p.y - g.y);
      if (alive.some(q => Math.hypot(q.x - g.x, q.y - g.y) < 80 * (1 + 0.5 * q.up[UP.badge]) * (JOBS[q.job].reach ?? 1))) g.fly = true;
      if (!g.fly) return true;
      if (d < 22) { this.xp += g.v * (1 + TRAINING * p.up[UP.training]); p.stats.notes++; return false; }
      const m = Math.min(d, 520 * dt);
      g.x += (p.x - g.x) / d * m; g.y += (p.y - g.y) / d * m;
      return true;
    });
    while (this.xp >= this.xpNeeded()) { this.xp -= this.xpNeeded(); this.level++; this.pending++; }
  }

  // Un collègue debout qui reste à côté d'un joueur à terre le relève. Passé une minute, il meurt.
  rescue(dt) {
    const all = [...this.players.values()];
    for (const p of all) {
      if (p.alive || p.dead) continue;
      const near = all.filter(o => o.alive && Math.hypot(o.x - p.x, o.y - p.y) < REVIVE.range), helpers = near.reduce((n, o) => n + (JOBS[o.job].revive ?? 1) * (1 + SPIRIT.speed * o.up[UP.spirit]), 0);
      if (helpers) p.revive += helpers * dt / REVIVE.time;
      else { p.revive = Math.max(0, p.revive - dt / REVIVE.time); p.down -= dt; }
      if (p.revive >= 1) { this.stand(p); if (near.some(o => isUltimate(o, 'spirit'))) p.safe = this.time + SPIRIT.safe; for (const o of near) o.stats.revives++; }
      else if (p.down <= 0) {
        p.dead = true; p.revive = 0;
        this.fx.push(['x', p.id]);
        if (this.lives > 0) this.useLife(p);
      }
    }
  }

  stand(p) {
    Object.assign(p, { alive: true, dead: false, down: DOWN_TIME, revive: 0, hp: p.maxHp / 2, safe: this.time + SAFE_TIME });
  }

  // Seul au bureau, l'Esprit d'équipe relève son joueur, une fois par partie.
  riseAlone(p) {
    this.stand(p); p.second = true; p.hp = p.maxHp * SPIRIT.solo[p.up[UP.spirit] - 1];
    if (isUltimate(p, 'spirit')) p.safe = this.time + SPIRIT.safe;
    this.fx.push(['se', p.id]);
  }

  // Dépense une vie du groupe : le joueur revient à côté d'un collègue debout.
  useLife(p) {
    this.lives--;
    const buddy = [...this.players.values()].find(o => o.alive);
    if (buddy) { p.x = buddy.x; p.y = buddy.y; }
    this.stand(p);
    this.fx.push(['r', p.id]);
  }

  hit(z, dmg, p) {
    if (z.hp <= 0 || z.down > this.time || z.hack) return;
    const type = ZOMBIES[z.type];
    if (type.dodge && this.random() < type.dodge) {
      if (!(z.missAt > this.time)) { z.missAt = this.time + 0.5; this.fx.push(['m', Math.round(z.x), Math.round(z.y)]); }
      return;
    }
    const crit = isUltimate(p, 'overtime') && this.random() < CRIT.chance ? CRIT.times : 1;
    if (crit > 1 && !(z.critAt > this.time)) { z.critAt = this.time + 0.5; this.fx.push(['t', Math.round(z.x), Math.round(z.y)]); }
    const loss = dmg * (1 + 0.12 * p.up[UP.overtime]) * (JOBS[p.job].damage ?? 1) * p.boost * crit * frailty(this, z) * (p.role === ROLE.shooter && Math.hypot(z.x - p.x, z.y - p.y) > GIFT.far ? GIFT.sharp : 1), taken = soak(this, z, loss, p), real = Math.min(z.hp, taken);
    p.stats.damage += real; p.view.hits = (p.view.hits + 1) % 1000; if (type.boss) p.stats.boss += real;
    if (taken < loss * 0.01 && z === this.boss && !(z.blockAt > this.time)) { z.blockAt = this.time + 0.5; this.fx.push(['b', Math.round(z.x), Math.round(z.y)]); }
    z.hp -= taken; if (z.link && !this.sharing) { this.sharing = true; for (const o of z.link.list) if (o !== z && o.hp > 0 && o.link?.d === z.link.d) this.hit(o, dmg * z.link.part, p); this.sharing = false; } if (this.srv) struck(this, z, p, real, z.hp <= 0 && !(type.reboot && !z.rose));
    if (z.hp <= 0 && z.type !== COPY) this.fall(z, p);
  }

  // Un zombie n'a plus de vie. p : le joueur qui l'a touché, s'il y en a un.
  fall(z, p) {
    const type = ZOMBIES[z.type];
    if (type.reboot && !z.rose) { // le terminal redémarre une fois, avec la moitié de sa vie
      z.rose = true; z.hp = z.max / 2; z.down = this.time + type.reboot; z.stun = Math.max(z.stun ?? 0, z.down);
      return;
    }
    if (p && type.speed) p.kills++; // un os n'est pas un zombie
    if (z.type === GIANT) openDice(this, RELIC.duck);
    if (z === this.boss) return; // butin et suite gérés par bossDown
    if (this.donuts.length < DONUT.max && this.random() < DONUT.chance) this.donuts.push({ id: this.nextId++, x: z.x, y: z.y, life: DONUT.life });
    if (this.gems.length < MAX_GEMS) this.gems.push({ id: this.nextId++, x: z.x, y: z.y, v: type.xp + (z.bag ?? 0) });
    else this.gems[(this.random() * this.gems.length) | 0].v += type.xp + (z.bag ?? 0);
  }

  // Le gagnant des dés reçoit l'objet unique du boss rare (relics.js).
  prize(p, item = RELIC.duck) { p.relic = item; p.gold = 1.5; }

  // Dans la tour, chacun a les pieds sur un plancher et cherche les échelles (tour.js).
  climbZombies(alive, dt) {
    const crowd = this.zombies.filter(z => z.hp > 0 && !ZOMBIES[z.type].boss);
    for (const z of this.zombies) {
      if (z.hp <= 0) continue;
      const t = ZOMBIES[z.type]; let p = null, best = Infinity; for (const q of alive) { const d = Math.abs(q.x - z.x) + 2.5 * Math.abs(q.y - z.y); if (q.alive && d < best) { best = d; p = q; } }
      if (!p) return;
      z.cool -= dt; const gap = Math.hypot(p.x - z.x, p.y - z.y);
      if (t.boss) { this.bossActs(z, p, dt); this.bite(z, p, gap); continue; }
      if (z.stun > this.time) continue;
      if (z.type === PALLET && (z.drop = (z.drop ?? 2) - dt) <= 0) { z.drop = TRAP.every; if (this.traps.length < TRAP.max && z.entered) this.traps.push({ id: this.nextId++, x: z.x, y: z.y, arm: 0.8, life: TRAP.life }); }
      if (z.squad) this.gems = this.gems.filter(g => g.fly || g.count || Math.hypot(g.x - z.x, g.y - z.y) > 30 || (z.bag += g.v, false)); // les 5S rangent ce qu'ils croisent
      tour.stalk(this, z, p, Math.min(PLAYER.speed * 0.95, t.speed * (1 + 0.04 * (this.wave - 1))) * (z.slow > this.time ? 0.45 : 1), dt, crowd);
      this.bite(z, p, gap);
    }
  }

  moveZombies(alive, dt) {
    if (this.tw) return this.climbZombies(alive, dt);
    const grid = new Map(), bones = this.bones, blocked = this.shut ?? BLOCKED[this.map], area = refuge(this);
    for (const z of this.zombies) { const c = cellOf(z); grid.has(c) ? grid.get(c).push(z) : grid.set(c, [z]); }
    for (const z of this.zombies) {
      if (z.hp <= 0 || z.held) continue; // attrapé par un objet unique : c'est lui qui le déplace
      if (z.hack) { hacked(this, z, dt); continue; }
      if (z.type === BONE) { z.x = z.ax; z.y = z.ay; continue; } // rien ne le déplace
      if (z.type === BARRIER) continue; // sa place : road.js
      const t = ZOMBIES[z.type], p = nearest(z, alive, Infinity);
      if (!p) return;
      const gap = Math.hypot(p.x - z.x, p.y - z.y);
      z.cool -= dt;
      if (z.stun > this.time && !t.boss) continue;
      if (onGuard(z, gap)) continue;
      const acts = t.boss && this.bossActs(z, p, dt);
      const speed = (t.boss ? t.speed * (z.quick ?? 1) : Math.min(PLAYER.speed * 0.95, t.speed * (1 + 0.04 * (this.wave - 1)))) * Math.min(z.slow > this.time ? (t.boss ? 0.75 : 0.45) : 1, area && inFire(area, z.x, z.y) ? DRILL.slow : 1) * lured(this, z) * (t.boss ? 1 : pace(this, z, p, gap));
      if (z.out && !t.boss) { const c = cellOf(z); chase(this, z, speed, dt, [-1, 0, 1].flatMap(v => [-1, 0, 1].flatMap(u => grid.get(c + v * GW + u) ?? []))); continue; }
      if (z.type === PALLET && (z.drop = (z.drop ?? 2) - dt) <= 0) {
        z.drop = TRAP.every;
        if (this.traps.length < TRAP.max) this.traps.push({ id: this.nextId++, x: z.x, y: z.y, arm: 0.8, life: TRAP.life });
      }
      if (z.squad && !(this.road && z.squad.line.some(o => o.hp > 0 && o.out)) && this.tidy(z, speed, dt)) { this.bite(z, p, gap); continue; }
      const goal = z.goal ?? p, field = z.goal ? this.scent : this.dist, far = z.goal ? Math.hypot(goal.x - z.x, goal.y - z.y) : gap;
      let tx = goal.x, ty = goal.y;
      const c = cellOf(z), cx = c % GW, cy = (c / GW) | 0;
      if (far > 70) {
        let best = blocked[c] ? 65535 : field[c], bx = 0, by = 0;
        for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
          const x = cx + ox, y = cy + oy;
          if (x < 0 || y < 0 || x >= GW || y >= GH) continue;
          if (ox && oy && (blocked[cy * GW + x] || blocked[y * GW + cx])) continue;
          const v = field[y * GW + x];
          if (v < best) { best = v; bx = ox; by = oy; }
        }
        if (bx || by) { tx = (cx + bx + 0.5) * CELL; ty = (cy + by + 0.5) * CELL; }
      }
      let dx = tx - z.x, dy = ty - z.y;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      if (!t.boss) for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        if (cx + ox < 0 || cx + ox >= GW) continue;
        for (const o of grid.get(c + oy * GW + ox) || []) {
          if (o === z) continue;
          const ex = z.x - o.x, ey = z.y - o.y, d = Math.hypot(ex, ey) || 0.01, min = t.r + ZOMBIES[o.type].r;
          if (d < min) { dx += (ex / d) * (1 - d / min) * 1.6; dy += (ey / d) * (1 - d / min) * 1.6; }
        }
      }
      const reach = t.r + PLAYER.r;
      if ((z.goal || gap > reach - 4) && !acts) this.move(z, dx * speed * dt, dy * speed * dt, t.r);
      if (bones.length && !t.boss) bump(z, t.r, bones, (...a) => this.move(...a));
      this.bite(z, p, gap);
      if (z.squad) this.trace(z);
    }
  }

  bite(z, p, gap) {
    const t = ZOMBIES[z.type];
    if (!(z.wind > 0) && gap >= t.r * (z.big ?? 1) + PLAYER.r + 4 + p.deep || z.cool > 0 || !p.alive || !t.dmg || (z === this.boss && (this.fight?.nap > 0 || this.fight?.daze > 0 || this.fight?.sleep))) return;
    let part = 1;
    if (this.srv && !t.boss) { part = strike(this, z, p, gap, t.r + PLAYER.r + 4 + p.deep); if (!part) return; }
    z.cool = 0.8;
    this.hurt(p, part * t.dmg * (t.boss ? 1 : 1 + 0.05 * (this.wave - 1)), z);
  }

  // Les 5S : le premier va de post-it en post-it, les autres suivent sa trace en ligne.
  // Renvoie false quand le premier n'a rien à ranger : il marche alors vers les joueurs comme les autres zombies.
  tidy(z, speed, dt) {
    const s = z.squad, line = s.line.filter(o => o.hp > 0), gone = s.line.indexOf(line[0]);
    if (gone > 0) s.trail.length = Math.max(0, s.trail.length - gone * LINE); // le suivant prend la tête, là où il est
    s.line = line;
    this.gems = this.gems.filter(g => {
      if (g.fly || g.count || Math.hypot(g.x - z.x, g.y - z.y) > 30) return true;
      z.bag += g.v;
      return false;
    });
    const rank = line.indexOf(z), t = ZOMBIES[z.type];
    if (rank > 0) {
      const at = s.trail[s.trail.length - 1 - rank * LINE] ?? s.trail[0] ?? z;
      const d = Math.hypot(at.x - z.x, at.y - z.y), m = Math.min(d, speed * 1.35 * dt);
      if (d > 1) this.move(z, (at.x - z.x) / d * m, (at.y - z.y) / d * m, t.r);
      return true;
    }
    if (z.skip > this.time) return false;
    let goal = null, best = 520;
    for (const g of this.gems) { const d = Math.hypot(g.x - z.x, g.y - z.y); if (!g.fly && !g.count && d < best) { best = d; goal = g; } }
    if (!goal) return false;
    const x = z.x, y = z.y, step = Math.min(best, speed * dt);
    this.move(z, (goal.x - x) / best * step, (goal.y - y) / best * step, t.r);
    // Bloqué par un meuble : on laisse ce post-it pour quelques secondes.
    z.stuck = Math.hypot(z.x - x, z.y - y) < step * 0.4 ? (z.stuck ?? 0) + dt : 0;
    if (z.stuck > 0.4) { z.stuck = 0; z.skip = this.time + 3; }
    this.trace(z);
    return true;
  }

  trace(z) {
    const { trail } = z.squad, last = trail.at(-1);
    if (last && Math.hypot(last.x - z.x, last.y - z.y) < 6) return;
    trail.push({ x: z.x, y: z.y });
    if (trail.length > 60) trail.shift();
  }

  snapshot() {
    const r = Math.round, d = v => r(v * 10) / 10, // au dixième : des positions entières feraient trembler les déplacements lents
      c = this.choice, rings = this.rings, fx = this.fx;
    this.rings = []; this.fx = [];
    return {
      t: 's', phase: this.phase, wave: this.wave, left: Math.max(0, Math.ceil(this.waveLeft)), time: r(this.time),
      lvl: this.level, xp: r(Math.min(1, this.xp / this.xpNeeded()) * 100), orbit: r(this.time * ORBIT.speed * 1000) / 1000,
      p: [...this.players.values()].map(p => [p.id, d(p.x), d(p.y), Math.ceil(p.hp / p.maxHp * 100), p.alive ? 1 : 0, r(p.aim * 100) / 100, p.kills, r(speedOf(p)), r(p.revive * 100), p.up.flatMap((l, i) => l ? [i, l] : []), p.dead ? -1 : !p.alive ? Math.ceil(p.down) : p.safe > this.time ? -2 : 0, p.boost > 1 ? 1 : 0, p.jam ? 1 : 0, (p.held > this.time && p.alive ? p.heldAs : 0) || carried(this, p) || (wrapped(this, p) ? 3 : heldFast(this, p) || (slips(this, p) || p.windy || slick(this, p) ? 1 : 0)), p.gold === null ? 0 : p.relic, ...(this.cold ? coldPlayer(p) : this.road ? [p.blind > this.time ? 1 : 0] : [])]),
      z: this.zombies.map(z => [z.id, d(z.x), d(z.y), z.type, Math.ceil((z.hp / z.max) * 100), z.warn > 0 ? 1 : z.wind > this.time || z.bang > this.time ? 21 : mood(this, z) || (z.hack ? 30 : z.held ? 31 : z.down > this.time ? 4 : z.stun > this.time ? (z.timed >= z.stun ? 18 : z.glued >= z.stun ? 10 : z.frost >= z.stun ? 11 : z.filmed >= z.stun ? 2 : 34) : z.burn ? 33 : z.slow > this.time ? 3 : 0), z.s ?? 0]),
      // Bilan figé à la fin : ceux qui arrivent ou partent ensuite n'y changent rien.
      board: this.phase === 'over' ? this.board ??= [...this.players.values()].map(p => [p.id, p.name, p.color, p.job, ...STATS.map(({ key }) => r(key === 'kills' ? p.kills : p.stats[key]))]) : undefined,
      won: this.won, lives: this.lives, boss: this.boss && [this.boss.type - FIRST_BOSS, Math.ceil(Math.max(0, this.boss.hp / this.boss.max) * 100)],
      h: this.shots.map(s => [s.id, d(s.x), d(s.y), r(s.a * 100) / 100, s.kind]),
      ft: fightView(this),
      w: this.zones.map(q => q.burn ? [q.id, r(q.x), r(q.y), q.r, r(q.left * 100) / 100, 1] : [q.id, r(q.x), r(q.y), q.r, r(q.left * 100) / 100]),
      b: this.bullets.map(b => [b.id, d(b.x), d(b.y), r(b.a * 100) / 100, b.kind, r(b.size ?? 0)]),
      g: this.gems.map(g => g.count ? [g.id, d(g.x), d(g.y), g.v, 1] : [g.id, d(g.x), d(g.y), g.v]),
      ev: eventView(this.event), v: rideView(this.ride), gag: gagView(this.gag), bt: this.map === 1 ? [d(this.belt.off), r(this.belt.speed)] : undefined, fr: this.fallen.length ? this.fallen : undefined, dice: diceView(this, this.dice), cd: coldView(this), sv: serversView(this), tw: this.tw ? [...tour.towerView(this), washView(this.fight)] : undefined, rd: roadView(this),
      d: this.devices.map(deviceView), f: fx,
      l: [...this.players.values()].flatMap(p => p.alive ? (p.beams ?? []).filter(b => b.z?.hp > 0).map(b => { const e = b.end ?? b.z; return [p.id, d(e.x), d(e.y), r(b.heat * 100)]; }) : []),
      o: this.donuts.map(o => [o.id, d(o.x), d(o.y), Math.ceil(o.life)]),
      k: this.traps.map(t => [t.id, r(t.x), r(t.y)]),
      rl: relicsView(this), e: rings,
      st: this.styles ? { left: Math.ceil(this.styles.left), wait: [...this.styles.wait] } : undefined,
      c: c && { left: Math.ceil(c.left), o: [...c.offers] },
    };
  }
}

function speedOf(p) { return PLAYER.speed * (1 + 0.08 * p.up[UP.shoes]) * (JOBS[p.job].speed ?? 1) * (p.fast ? RUSH.speed : 1) * (p.free ? HOURS.speed : 1) * (p.sticky ? CLAWS.honey.slow : 1); }

// De combien un joueur est enfoncé dans un meuble : les zombies l'atteignent par-dessus, on ne peut pas s'y cacher.
function depth(p, obstacles) {
  let most = 0;
  for (const f of obstacles) most = Math.max(most, Math.min(p.x - f.x, f.x + f.w - p.x, p.y - f.y, f.y + f.h - p.y) + PLAYER.r);
  return most;
}

export function nearest(o, list, max) {
  let best = null, bd = max * max;
  for (const e of list) {
    if (e.alive === false || e.hp <= 0 || e.hack) continue;
    const d = (e.x - o.x) ** 2 + (e.y - o.y) ** 2;
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
