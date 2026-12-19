// The first attack is free. The next two share a mana cost but cool down independently.
const kits = {
    sword: ['double-slash', 'dash-strike', 'heavy-cleave', 'sword-combo'],
    scythe: ['scythe-reap', 'spin-slash', 'heavy-cleave', 'soul-harvest'],
    hammer: ['hammer-smash', 'uppercut', 'earth-stomp', 'ground-pound'],
    claw: ['claw-swipe', 'dagger-flurry', 'uppercut', 'phantom-rush'],
    bow: ['arrow-shot', 'frost-shot', 'flame-shot', 'arrow-volley'],
};
export const spells = [
    'lightning-strike',
    'blizzard-vortex',
    'dark-explosion',
    'smite',
    'mana-burst',
    'fireball',
    'meteor',
];
export const arrows = ['arrow-shot', 'frost-shot', 'flame-shot', 'arrow-volley'];
const effects = {
    fireball: 'burn',
    meteor: 'burn',
    'flame-shot': 'burn',
    'blizzard-vortex': 'frozen',
    'frost-shot': 'slow',
    'lightning-strike': 'stun',
    'earth-stomp': 'stun',
    'ground-pound': 'stun',
    'dark-explosion': 'curse',
    'scythe-reap': 'curse',
    'soul-harvest': 'drain',
    'mana-burst': 'slow',
    'dagger-flurry': 'bleed',
    'phantom-rush': 'bleed',
};
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const clamp = (n) => Math.max(0, Math.min(100, n));

export function newMatch(previous) {
    return {
        weapon: pick(Object.keys(kits).filter((name) => name !== previous)),
        hp: [100, 100],
        mana: [40, 40],
        cooldowns: [{}, {}],
        status: [null, null],
        time: 0,
        move: 'spawn',
        duration: 1.9,
        attacker: Math.floor(Math.random() * 2),
        turn: 0,
        hit: Infinity,
        deck: [],
        lastSkill: null,
        damage: 0,
        critical: false,
        ultimate: false,
        blocked: false,
        slowed: false,
        stun: false,
        notices: ['', ''],
    };
}

function chooseMove(s) {
    const i = s.attacker,
        cd = s.cooldowns[i],
        kit = kits[s.weapon];
    s.ultimate = s.mana[i] === 100 && !cd.ultimate;
    let move;
    if (s.ultimate) {
        move = i ? 'meteor' : kit[3];
        s.mana[i] = 0;
        cd.ultimate = 4;
    } else if (i) {
        if (!s.deck.length) s.deck = spells.filter((name) => name !== 'meteor');
        move = pick(s.deck);
        s.deck.splice(s.deck.indexOf(move), 1);
    } else {
        const skills = kit.slice(1, 3).filter((name) => !cd[name]);
        if (skills.length && s.mana[i] >= 15 && s.lastSkill !== true) {
            move = pick(skills);
            cd[move] = 3;
            s.mana[i] -= 15;
        } else move = kit[0];
    }
    if (!i) s.lastSkill = move !== kit[0] && !s.ultimate;
    // Cooldowns count the owner's turns, including the turn the skill fires.
    for (const key of Object.keys(cd)) cd[key] = Math.max(0, cd[key] - 1);
    return move;
}

function nextTurn(s) {
    if (s.move === 'death') {
        Object.assign(s, newMatch(s.weapon));
        return;
    }
    if (s.turn && !s.stun) s.attacker = 1 - s.attacker;
    const i = s.attacker,
        target = 1 - i;
    s.notices = ['', ''];
    s.slowed = false;
    const status = s.status[i];
    if (status) {
        if (['burn', 'bleed'].includes(status.name)) {
            s.hp[i] = clamp(s.hp[i] - 4);
            s.notices[i] = status.name + ' −4';
        }
        s.slowed = status.name === 'slow';
        if (s.slowed) s.notices[i] = 'slowed';
        if (status.name === 'curse') s.notices[i] = 'cursed';
        if (--status.turns === 0) s.status[i] = null;
    }
    if (s.hp.includes(0)) {
        s.move = 'death';
        s.duration = 1.85;
        s.hit = Infinity;
        return;
    }
    s.turn++;
    s.move = chooseMove(s);
    const guard = !s.ultimate && !s.stun && !s.cooldowns[target].shield && Math.random() < 0.2;
    s.blocked = guard;
    if (guard) s.cooldowns[target].shield = 2;
    if (guard && s.move === 'fireball') s.move = 'dodge';
    if (guard && !i && s.weapon !== 'bow' && s.move === kits[s.weapon][0]) s.move = 'parry';
    s.critical = !guard && !s.ultimate && Math.random() < 0.2;
    s.stun = false;
    const bonus = i ? 0 : s.weapon === 'sword' ? 6 : s.weapon === 'bow' ? 4 : 2;
    const base = s.ultimate ? 29 : 14 + bonus + Math.floor(Math.random() * 5);
    s.damage = guard
        ? ['parry', 'dodge'].includes(s.move)
            ? 0
            : 3
        : base + (s.critical ? 7 : 0) + (status?.name === 'curse' ? -5 : 0);
    s.hit =
        arrows.includes(s.move) || ['fireball', 'dodge'].includes(s.move)
            ? 1.43
            : s.move === 'sword-combo'
              ? 1.65
              : 1;
    s.duration = s.ultimate ? 2.8 : s.move === 'dark-explosion' ? 2.6 : 2.12;
    s.before = [...s.hp];
}

function impact(s) {
    const i = s.attacker,
        target = 1 - i;
    s.hp[target] = clamp(s.hp[target] - s.damage);
    s.damage = null;
    if (!s.ultimate) s.mana[i] = clamp(s.mana[i] + (s.slowed ? 12 : i ? 24 : 32));
    s.mana[target] = clamp(s.mana[target] + 10);
    if (s.blocked) {
        s.notices[target] = ['dodge', 'parry'].includes(s.move) ? 'evaded' : 'shield block';
        return;
    }
    if (!s.hp[target]) return;
    const name = effects[s.move];
    if (!name) return;
    if (name === 'drain') {
        s.hp[i] = clamp(s.hp[i] + 8);
        s.notices[i] = 'drain +8';
    } else if (name === 'frozen' || name === 'stun') {
        s.stun = Math.random() < 0.4 && !s.cooldowns[target].resolve;
        if (s.stun) s.cooldowns[target].resolve = 2;
        if (!s.stun || name === 'frozen') s.status[target] = { name: 'slow', turns: 1 };
        s.notices[target] = s.stun ? (name === 'stun' ? 'stunned' : 'frozen') : 'slowed';
    } else {
        s.status[target] = { name, turns: name === 'burn' || name === 'bleed' ? 2 : 1 };
        s.notices[target] = name;
    }
}

export function advance(s) {
    s.time += (s.slowed ? 0.8 : 1) / 24;
    if (s.time >= s.duration) {
        s.time = 0;
        if (s.hp.includes(0) && s.move !== 'death') {
            s.move = 'death';
            s.duration = 1.85;
            s.hit = Infinity;
        } else nextTurn(s);
    }
    if (s.time >= s.hit && s.damage !== null) impact(s);
}
