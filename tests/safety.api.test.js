import {after, before, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {startServer} from './server-helper.js';

const valid = {roomId: 1, owner: 'Nam', title: 'Họp thử', date: '2030-05-06', startTime: '09:00', endTime: '10:00'};

describe('Booking API safety', () => {
  let server;
  before(async () => {
    server = await startServer();
  });
  after(async () => {
    await server.stop();
  });

  const post = (body) => server.api('/api/bookings', {method: 'POST', body});

  it('rejects a title made of spaces only', async () => {
    assert.equal((await post(JSON.stringify({...valid, title: '   '}))).status, 400);
  });

  it('rejects a date that does not exist', async () => {
    assert.equal((await post(JSON.stringify({...valid, date: '2030-02-31'}))).status, 400);
  });

  it('rejects a room that does not exist', async () => {
    assert.equal((await post(JSON.stringify({...valid, roomId: 9999}))).status, 400);
  });

  it('moves a booking to a free time', async () => {
    assert.equal((await post(JSON.stringify({...valid, date: '2030-05-07'}))).status, 201);
    const list = (await server.api('/api/bookings')).body;
    const target = list.find((booking) => booking.date === '2030-05-07');
    const moved = await server.api(`/api/bookings/${target.id}/reschedule`, {
      method: 'PATCH',
      body: JSON.stringify({startTime: '09:30', endTime: '10:30'}),
    });
    assert.equal(moved.status, 200);
  });

  it('refuses to move a booking onto another one', async () => {
    await post(JSON.stringify({...valid, date: '2030-05-08'}));
    await post(JSON.stringify({...valid, date: '2030-05-08', startTime: '11:00', endTime: '12:00'}));
    const list = (await server.api('/api/bookings')).body;
    const second = list.find((booking) => booking.date === '2030-05-08' && booking.startTime === '11:00');
    const moved = await server.api(`/api/bookings/${second.id}/reschedule`, {
      method: 'PATCH',
      body: JSON.stringify({startTime: '09:30', endTime: '10:30'}),
    });
    assert.equal(moved.status, 409);
  });

  for (const [label, rawBody] of [
    ['malformed JSON', '{bad'],
    ['empty body', ''],
    ['null JSON', 'null'],
    ['missing fields', '{}'],
  ]) {
    it(`rejects ${label} on POST /api/bookings with 400 and keeps server alive`, async () => {
      const response = await post(rawBody);
      assert.equal(response.status, 400);
      assert.equal(typeof response.body.error, 'string');
      assert.ok(response.body.error.trim().length > 0);
      assert.equal((await server.api('/api/health')).status, 200);
    });
  }

  for (const [label, rawBody] of [
    ['malformed JSON', '{bad'],
    ['null JSON', 'null'],
  ]) {
    it(`rejects ${label} on PATCH /api/bookings/:id/cancel with 400 and keeps server alive`, async () => {
      const response = await server.api('/api/bookings/1/cancel', {method: 'PATCH', body: rawBody});
      assert.equal(response.status, 400);
      assert.equal(typeof response.body.error, 'string');
      assert.ok(response.body.error.trim().length > 0);
      assert.equal((await server.api('/api/health')).status, 200);
    });
  }
});
