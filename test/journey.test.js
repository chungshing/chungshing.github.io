import assert from 'node:assert/strict';
import test from 'node:test';
import { getExperience } from '../src/data/journey.js';

test('Thoughtworks stays current even if the visitor clock predates the start month', () => {
    const [company] = getExperience(new Date('2026-12-31T15:59:59.999Z'));
    assert.equal(company.tenure, '0 months');
    assert.equal(getExperience(new Date('2026-11-01T00:00:00Z'))[0].tenure, '0 months');
    assert.equal(company.roles[0].status, 'current');
    assert.equal(company.roles[0].period, 'Jan 2027 — Present');
    assert.match(company.roles[0].description, /Building software/);
});

test('Thoughtworks counts January as the first month in Singapore', () => {
    const [company] = getExperience(new Date('2026-12-31T16:00:00Z'));
    assert.equal(company.tenure, '1 month');
    assert.equal(company.roles[0].status, 'current');
    assert.equal(company.roles[0].period, 'Jan 2027 — Present');
    assert.match(company.roles[0].description, /Building software/);
});

test('Thoughtworks tenure rolls over at the Singapore month boundary', () => {
    assert.equal(getExperience(new Date('2027-01-31T15:59:59Z'))[0].tenure, '1 month');
    assert.equal(getExperience(new Date('2027-01-31T16:00:00Z'))[0].tenure, '2 months');
});

test('inclusive tenure reaches one year in December and continues into January', () => {
    assert.equal(getExperience(new Date('2027-11-30T16:00:00Z'))[0].tenure, '1 year');
    assert.equal(getExperience(new Date('2027-12-31T16:00:00Z'))[0].tenure, '1 year 1 month');
});

test('inclusive tenure advances without changing past roles', () => {
    const [company, st, ncs] = getExperience(new Date('2028-01-31T16:00:00Z'));
    assert.equal(company.tenure, '1 year 2 months');
    assert.equal(company.roles[0].period, 'Jan 2027 — Present');
    assert.equal(st.tenure, '1 year');
    assert.equal(st.roles[0].status, 'past');
    assert.equal(ncs.roles[0].status, 'past');
    assert.equal(ncs.roles[0].period, 'Sep 2019 — Feb 2020');
});
