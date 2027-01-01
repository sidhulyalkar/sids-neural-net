import assert from 'node:assert/strict';
import test from 'node:test';
import {
  artistIndex,
  artistKey,
  artistsInSet,
  concerts,
  concertsByDate,
  concertsInChapter,
  concertsOnTrip,
  dateLabel,
  setsOf,
} from '../src/data/concerts';
import { chapters, dayTrips, findPage } from '../src/data/travel';

const iso = /^\d{4}-\d{2}-\d{2}$/;

test('ids are unique and every show has at least one set', () => {
  assert.equal(new Set(concerts.map((c) => c.id)).size, concerts.length);
  for (const c of concerts) {
    // A festival found only in the ticket emails may still be waiting on its day's lineup.
    if (setsOf(c).length === 0) assert.ok(c.review && c.kind === 'festival' && c.note, c.id);
  }
});

test('pinned dates are ISO and confidence matches what is known', () => {
  for (const c of concerts) {
    assert.match(c.sort, iso, c.id);
    if (c.date) {
      assert.match(c.date, iso, c.id);
      assert.equal(c.sort, c.date, `${c.id} sorts by its date`);
      assert.notEqual(c.confidence, 'approx', c.id);
      if (c.to) assert.ok(c.to >= c.date, c.id);
    } else {
      assert.equal(c.confidence, 'approx', c.id);
      assert.ok(c.when, `${c.id} says when, roughly`);
    }
    if (c.confidence === 'confirmed') assert.ok(c.videos && c.videos > 0, `${c.id} is backed by library videos`);
    for (const d of c.days ?? []) if (d.date) assert.ok(d.date >= c.date! && d.date <= (c.to ?? c.date!), `${c.id} ${d.label}`);
  }
});

test('trips and day trips that shows link to exist, and their dates agree', () => {
  for (const c of concerts) {
    if (c.trip) {
      const trip = findPage(c.trip);
      assert.ok(trip && trip.kind === 'trip', `${c.id} -> ${c.trip}`);
      if (c.date && trip.kind === 'trip') assert.ok(c.date >= trip.from && c.date <= (trip.to ?? trip.from), `${c.id} inside ${trip.id}`);
    }
    if (c.dayTrip) {
      const d = dayTrips.find((x) => x.id === c.dayTrip);
      assert.ok(d, c.id);
      if (c.date) assert.ok(d.dates.includes(c.date), c.id);
    }
  }
});

test('b2b sets count for both artists, and named duos for their members', () => {
  assert.deepEqual(artistsInSet({ name: 'Neonix b2b Syzy' }), ['Neonix', 'Syzy']);
  assert.deepEqual(artistsInSet({ name: 'Bloodsport', members: ['Riot Ten', 'SAYMYNAME'] }), ['Bloodsport', 'Riot Ten', 'SAYMYNAME']);
  const riotTen = artistIndex().find((a) => a.key === artistKey('Riot Ten'));
  assert.ok(riotTen && riotTen.shows.length >= 2, 'Riot Ten via Bloodsport and Give Thanks');
});

test('artist index has no near-duplicate names', () => {
  const keys = artistIndex().map((a) => a.key);
  assert.equal(new Set(keys).size, keys.length);
  const trivecta = artistIndex().find((a) => a.key === 'trivecta');
  assert.ok(trivecta && trivecta.shows.length >= 4);
});

test('newest first, and labels never invent a day for unpinned shows', () => {
  const list = concertsByDate();
  for (let i = 1; i < list.length; i++) assert.ok(list[i - 1].sort >= list[i].sort);
  for (const c of concerts) if (!c.date) assert.doesNotMatch(dateLabel(c), /\b\d{1,2} [A-Z][a-z]{2}\b/, c.id);
  assert.equal(dateLabel(concerts.find((c) => c.id === 'edc-2019')!), '17–19 May 2019');
});

test('trip and chapter pages get their shows', () => {
  assert.ok(concertsOnTrip('edc-las-vegas-2019').some((c) => c.id === 'edc-2019'));
  const sd = chapters.find((c) => c.id === 'san-diego-years')!;
  assert.ok(concertsInChapter(sd).some((c) => c.id === 'illenium-ascend-2019'));
  const hou = chapters.find((c) => c.id === 'houston-years')!;
  const houShows = concertsInChapter(hou);
  assert.ok(houShows.length >= 20);
  assert.ok(houShows.every((c) => c.city?.endsWith(', TX')));
});

test('ticket finds are pinned, flagged for review, and land on their trips and chapters', () => {
  const awake = concerts.find((c) => c.id === 'illenium-awake-2018')!;
  assert.equal(awake.date, '2018-11-23');
  assert.equal(awake.venue, 'Bill Graham Civic Auditorium');
  assert.ok(concertsOnTrip('oahu-2024').some((c) => c.id === 'volpeverse-2024'));
  assert.ok(concertsOnTrip('new-york-2023').some((c) => c.id === 'gov-ball-2023'));
  const bay = chapters.find((c) => c.id === 'bay-area-now')!;
  assert.ok(concertsInChapter(bay).some((c) => c.id === 'dabin-frost-2024'));
  for (const c of concerts) if (c.confidence === 'ticket') assert.ok(c.date, c.id);
  assert.ok(concerts.filter((c) => c.review).length > 0);
});
