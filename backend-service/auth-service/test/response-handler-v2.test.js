import assert from 'node:assert/strict';
import { test } from 'node:test';
import ResponseHandler from '../src/utils/ResponseHandlerV2.js';

function createResponse() {
  return {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    send(...args) {
      this.sent = args;
      return this;
    },
  };
}

test('created responses return HTTP 201 with data and versioned metadata', () => {
  const res = createResponse();
  const data = { id: 'student-1' };
  assert.equal(ResponseHandler.created(res, { data, metadata: { source: 'registration' } }), res);

  const { trackingId, timestamp, ...body } = res.body;
  assert.equal(res.statusCode, 201);
  assert.deepEqual(body, {
    success: true,
    statusCode: 201,
    message: 'Resource created successfully',
    data,
    metadata: { version: 'v2', source: 'registration' },
  });
  assert.match(trackingId, /^\d+-[0-9a-f-]{36}$/);
  assert.equal(new Date(timestamp).toISOString(), timestamp);
});

test('validation errors retain details and omit the data field', () => {
  const res = createResponse();
  const errors = [{ field: 'email', message: 'Email is required' }];
  ResponseHandler.validationError(res, { errors });

  assert.equal(res.statusCode, 422);
  assert.equal(res.body.statusCode, 422);
  assert.equal(res.body.success, false);
  assert.equal(res.body.message, 'Validation failed');
  assert.deepEqual(res.body.errors, errors);
  assert.equal(Object.hasOwn(res.body, 'data'), false);
});

test('no-content responses send HTTP 204 without a body', () => {
  const res = createResponse();
  assert.equal(ResponseHandler.noContent(res), res);
  assert.equal(res.statusCode, 204);
  assert.deepEqual(res.sent, []);
  assert.equal(Object.hasOwn(res, 'body'), false);
});

test('paginated responses normalize numeric query strings and expose page boundaries', () => {
  const items = [{ id: 'student-21' }];
  const res = createResponse();
  ResponseHandler.paginated(res, { data: items, page: '3', limit: '10', total: 21 });

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.data, {
    items,
    pagination: { page: 3, limit: 10, total: 21, totalPages: 3, hasNext: false, hasPrev: true },
  });
});
