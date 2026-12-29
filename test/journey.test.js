import assert from 'node:assert/strict';
import test from 'node:test';
import { getExperience } from '../src/data/journey.js';

test('Thoughtworks is incoming until midnight in Singapore', () => {
    const [company] = getExperience(new Date('2026-12-31T15:59:59.999Z'));
    assert.equal(company.tenure, 'Incoming');
    assert.equal(company.roles[0].period, 'Starting Jan 2027');
    assert.equal(company.roles[0].description, null);
});

test('Thoughtworks becomes current on January 1 in Singapore', () => {
    const [company] = getExperience(new Date('2026-12-31T16:00:00Z'));
    assert.equal(company.tenure, 'Since Jan 2027');
    assert.equal(company.roles[0].period, 'Jan 2027 — Present');
    assert.match(company.roles[0].description, /Building software/);
});

test('tenure advances by completed months without changing past roles', () => {
    const [company, st, ncs] = getExperience(new Date('2028-01-31T16:00:00Z'));
    assert.equal(company.tenure, '1 year 1 month');
    assert.equal(company.roles[0].period, 'Jan 2027 — Present');
    assert.equal(st.tenure, '1 year');
    assert.equal(ncs.roles[0].period, 'Sep 2019 — Feb 2020');
});
