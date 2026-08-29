import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidMoroccanPhone, isValidPassword } from '../utils/validation.js';
import { generateToken, verifyToken } from '../utils/jwt.js';
import { serializeDish } from '../utils/serializers.js';
import bcrypt from 'bcrypt';
import { publicSettingKeys } from '../routes/settings.js';
import { canTransitionOrderStatus } from '../utils/orderStatus.js';
import { buildAvailableMenuWhere } from '../utils/menuOfDay.js';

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

test('bcrypt 6 verifies correct and incorrect passwords', async () => {
  const hash = await bcrypt.hash('PreviewPassword1!', 10);
  assert.equal(await bcrypt.compare('PreviewPassword1!', hash), true);
  assert.equal(await bcrypt.compare('wrong-password', hash), false);
});

test('public settings allowlist never exposes secret keys', () => {
  const serialized = Object.fromEntries(publicSettingKeys.map((key) => [key, 'value']));
  for (const forbidden of ['JWT_SECRET', 'DATABASE_URL', 'SMTP_PASS', 'TWILIO_AUTH_TOKEN', 'password', 'credentials']) {
    assert.equal(Object.hasOwn(serialized, forbidden), false);
  }
});

test('order status transitions enforce the backend state machine', () => {
  assert.equal(canTransitionOrderStatus('PENDING', 'CONFIRMED'), true);
  assert.equal(canTransitionOrderStatus('DELIVERED', 'PENDING'), false);
});

test('menu of the day Prisma filter keeps the available dish relation', () => {
  assert.deepEqual(buildAvailableMenuWhere('2026-09-01'), {
    date: '2026-09-01',
    dish: { isAvailable: true }
  });
});
