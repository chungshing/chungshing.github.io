const weapons = ['sword', 'scythe', 'hammer', 'claw', 'bow'];
const attacks = {
    sword: 'double-slash',
    scythe: 'scythe-reap',
    hammer: 'hammer-smash',
    claw: 'claw-swipe',
    bow: 'arrow',
};
export const spells = [
    'lightning-strike',
    'blizzard-vortex',
    'dark-explosion',
    'smite',
    'mana-burst',
    'fireball',
];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function newMatch(previous) {
    return {
        weapon: pick(weapons.filter((name) => name !== previous)),
        hp: [100, 100],
        time: 0,
        move: 'spawn',
        duration: 1.9,
        attacker: Math.floor(Math.random() * 2),
        deck: [],
        turn: 0,
    };
}

function nextTurn(state) {
    if (state.move === 'death') {
        Object.assign(state, newMatch(state.weapon));
        return;
    }
    if (state.hp.includes(0)) {
        state.move = 'death';
        state.duration = 1.85;
        return;
    }
    if (state.turn && !state.stun) state.attacker = 1 - state.attacker;
    state.turn++;
    if (state.attacker) {
        if (!state.deck.length) state.deck = [...spells];
        state.move = pick(state.deck);
        state.deck.splice(state.deck.indexOf(state.move), 1);
        if (state.move === 'fireball' && Math.random() < 0.35) state.move = 'dodge';
    } else {
        state.move = attacks[state.weapon];
        if (state.turn > 2 && state.weapon !== 'bow') {
            const roll = Math.random();
            if (roll < 0.1) state.move = 'parry';
            else if (roll < 0.32) state.move = 'uppercut';
        }
    }
    const blocked = ['parry', 'dodge'].includes(state.move);
    state.critical = !blocked && Math.random() < 0.27;
    state.stun =
        !blocked &&
        !state.stun &&
        ['hammer-smash', 'lightning-strike', 'mana-burst'].includes(state.move) &&
        Math.random() < 0.55;
    state.damage = blocked
        ? 0
        : Math.floor((state.attacker ? 20 : 23) + Math.random() * 10) + (state.critical ? 14 : 0);
    state.hit = ['arrow', 'fireball', 'dodge'].includes(state.move) ? 1.43 : 1;
    state.duration = state.move === 'dark-explosion' ? 2.9 : state.move === 'parry' ? 2 : 2.46;
    state.before = [...state.hp];
}

export function advance(state) {
    state.time += 1 / 24;
    if (state.time >= state.duration) {
        state.time = 0;
        nextTurn(state);
    }
    if (state.time >= state.hit && state.damage) {
        const target = 1 - state.attacker;
        state.hp[target] = Math.max(0, state.hp[target] - state.damage);
        if (!state.hp[target]) state.stun = false;
        state.damage = 0;
    }
}
