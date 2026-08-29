import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidMoroccanPhone, isValidPassword } from '../utils/validation.js';
import { generateToken, verifyToken } from '../utils/jwt.js';
import { serializeDish } from '../utils/serializers.js';

test('validates account credentials', () => {
  assert.equal(isValidMoroccanPhone('+212612345678'), true);
  assert.equal(isValidMoroccanPhone('0612345678'), false);
  assert.equal(isValidPassword('Password1'), true);
  assert.equal(isValidPassword('password'), false);
});

test('generates and validates a JWT payload', () => {
  const token = generateToken({ userId: 42, role: 'client' });
  assert.equal(verifyToken(token).userId, 42);
  assert.equal(verifyToken('invalid-token'), null);
});

test('serializes dishes to the public API contract without broken upload URLs', () => {
  const result = serializeDish({
    id: 1,
    name: 'Plat',
    description: null,
    priceCents: 1200,
    imagePath: '/uploads/plat.jpg',
    category: 'Menu',
    isAvailable: true,
    options: [{ id: 2, name: 'Option', priceCents: 200 }]
  });
  assert.deepEqual(result, {
    id: 1,
    name: 'Plat',
    description: null,
    price_cents: 1200,
    image_path: null,
    category: 'Menu',
    is_available: true,
    options: [{ id: 2, name: 'Option', price_cents: 200 }]
  });
});
