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
// A mark lasts until the next incoming attack, independently of turn-based debuffs.
const marks = {
    'blizzard-vortex': 'ice',
    'frost-shot': 'ice',
    fireball: 'fire',
    'flame-shot': 'fire',
    meteor: 'fire',
    'dark-explosion': 'shadow',
    'scythe-reap': 'shadow',
};
const reactions = {
    ice: {
        'lightning-strike': 'shatter',
        'arrow-shot': 'shatter',
        'arrow-volley': 'shatter',
        fireball: 'melt',
        meteor: 'melt',
        'flame-shot': 'melt',
    },
    fire: {
        'blizzard-vortex': 'melt',
        'frost-shot': 'melt',
        'lightning-strike': 'overload',
        'arrow-volley': 'overload',
    },
    shadow: {
        smite: 'eclipse',
        'mana-burst': 'eclipse',
        'heavy-cleave': 'eclipse',
        'soul-harvest': 'eclipse',
    },
};

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const clamp = (n) => Math.max(0, Math.min(100, n));

// Draw each option once per cycle, avoiding a repeat at the boundary.
function draw(options, remaining = [], last) {
    const pool = remaining.length ? remaining : options;
    const value = pick(pool.filter((item) => item !== last));
    return [value, pool.filter((item) => item !== value)];
}
export function newMatch(previous) {
    const [arena, arenas] = draw(
        ['dusk', 'snow', 'ruins', 'castle'],
        previous?.arenas,
        previous?.arena
    );
    const [weapon, weapons] = draw(Object.keys(kits), previous?.weapons, previous?.weapon);
    const [affinity, affinities] = draw(
        spells.filter((name) => name !== 'meteor'),
        previous?.affinities,
        previous?.affinity
    );
    return {
        weapon,
        weapons,
        arena,
        arenas,
        affinity,
        affinities,
        champion: previous?.champion ?? null,
        streak: previous?.streak ?? 0,
        elapsed: 0,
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
        deck: spells.filter((name) => name !== 'meteor'),
        lastSkill: null,
        damage: 0,
        critical: false,
        ultimate: false,
        blocked: false,
        slowed: false,
        stun: false,
        berserk: false,
        shieldUsed: false,
        manaShield: false,
        revived: null,
        marks: [null, null],
        reaction: null,
        perfect: false,
        counterAt: Infinity,
        finishAt: Infinity,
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
        move = s.turn <= 2 && s.deck.includes(s.affinity) ? s.affinity : pick(s.deck);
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

function resolveKnockout(s) {
    const fallen = s.hp.indexOf(0);
    s.hit = s.finishAt = s.counterAt = Infinity;
    s.berserk = s.stun = s.slowed = s.ultimate = s.critical = s.manaShield = false;
    s.notices = ['', ''];
    s.damage = null;
    if (s.revived === null && Math.random() < 0.15) {
        s.move = 'resurrection';
        s.duration = 2.75;
        s.revived = fallen;
        s.hp[fallen] = 25;
        s.status[fallen] = s.marks[fallen] = null;
        s.notices[fallen] = '+25 HP';
        // The revived character takes the next turn.
        s.attacker = 1 - fallen;
    } else {
        const winner = 1 - fallen;
        s.streak = s.champion === winner ? s.streak + 1 : 1;
        s.champion = winner;
        s.move = 'death';
        s.duration = 1.85;
    }
}

function nextTurn(s) {
    if (s.move === 'death') {
        Object.assign(s, newMatch(s));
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
    if (s.hp.includes(0)) return resolveKnockout(s);
    s.berserk = i === 0 && s.hp[0] < 25;
    s.manaShield = false;
    s.turn++;
    s.move = chooseMove(s);
    const guard = !s.ultimate && !s.stun && !s.cooldowns[target].shield && Math.random() < 0.2;
    s.blocked = guard;
    s.perfect = guard && Math.random() < 0.45;
    s.reaction = null;
    s.counterAt = Infinity;
    if (guard) s.cooldowns[target].shield = 2;
    if (guard && !s.perfect && s.move === 'fireball') s.move = 'dodge';
    if (guard && !s.perfect && !i && s.weapon !== 'bow' && s.move === kits[s.weapon][0])
        s.move = 'parry';
    s.critical = !guard && !s.ultimate && Math.random() < 0.2;
    s.stun = false;
    const bonus = i ? 0 : s.weapon === 'sword' ? 6 : s.weapon === 'bow' ? 4 : 2;
    const base = s.ultimate ? 29 : 14 + bonus + Math.floor(Math.random() * 5);
    s.damage = guard
        ? ['parry', 'dodge'].includes(s.move)
            ? 0
            : 3
        : base + (s.critical ? 7 : 0) + (status?.name === 'curse' ? -5 : 0);
    if (s.berserk && !guard) s.damage += 3;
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
    const mark = s.marks[target];
    s.marks[target] = null;
    if (!s.blocked) {
        s.reaction = reactions[mark]?.[s.move] ?? null;
        if (s.reaction) {
            s.damage += 6;
            s.status[target] = null;
        } else s.marks[target] = marks[s.move] ?? null;
    }
    if (s.perfect) {
        s.counterAt = s.hit + 0.38;
        s.notices[target] = 'perfect parry';
    } else {
        // Spend mana once, only on a hit that would bring the mage below 30 HP.
        if (
            target === 1 &&
            !s.blocked &&
            !s.shieldUsed &&
            s.mana[1] >= 25 &&
            s.hp[1] - s.damage < 30
        ) {
            s.shieldUsed = s.manaShield = true;
            s.mana[1] -= 25;
            s.damage = Math.max(0, s.damage - 7);
        }
        s.hp[target] = clamp(s.hp[target] - s.damage);
        if (!s.hp[target]) s.finishAt = s.time;
    }
    s.damage = null;
    if (!s.ultimate) s.mana[i] = clamp(s.mana[i] + (s.slowed ? 12 : i ? 24 : 32));
    s.mana[target] = clamp(s.mana[target] + 10);
    if (s.perfect) return;
    if (s.reaction) {
        s.notices[target] = s.reaction + ' +6';
        return;
    }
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
    s.elapsed += 1 / 24;
    const finishing = s.time >= s.finishAt && s.time < s.finishAt + 0.18;
    s.time += (finishing ? 0.35 : (s.slowed ? 0.8 : 1) * (s.berserk ? 1.35 : 1)) / 24;
    if (s.time >= s.duration) {
        s.time = 0;
        if (s.hp.includes(0) && s.move !== 'death') resolveKnockout(s);
        else nextTurn(s);
    }
    if (s.time >= s.hit && s.damage !== null) impact(s);
    if (s.time >= s.counterAt) {
        s.counterAt = Infinity;
        s.hp[s.attacker] = clamp(s.hp[s.attacker] - 9);
        s.notices[s.attacker] = 'reflected −9';
        if (!s.hp[s.attacker]) s.finishAt = s.time;
    }
}

// Name, effect, time offset and horizontal alignment relative to the defeated character.
export const finishers = {
    sword: ['Final Cleave', 'heavy-cleave', 0.06, -22],
    hammer: ['Fault Line', 'earth-stomp', 0.36, -31],
    scythe: ['Last Reap', 'scythe-reap', 0.02, -22],
    claw: ['Rending Strike', 'claw-swipe', 0, -19],
    bow: ['Piercing Shot', 'arrow-shot', 0.63, -66],
    elementalist: ['Starfall', 'smite', 0.4, 0],
};
export function finisher(state) {
    return finishers[state.hp[0] ? state.weapon : 'elementalist'];
}
