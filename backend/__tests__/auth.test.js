const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');

describe('dashboard API authentication', () => {
  const secret = 'isolated-test-secret';
  let previous;
  beforeAll(() => { previous = process.env.JWT_SECRET; process.env.JWT_SECRET = secret; });
  afterAll(() => { if (previous === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = previous; });
  function run(token) {
    const req = { headers: token ? { authorization: `Bearer ${token}` } : {} };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();
    auth(req, res, next);
    return { req, res, next };
  }
  test.each([undefined, 'invalid', jwt.sign({ id: 'test' }, secret, { expiresIn: -1 })])('rejects missing, invalid or expired credentials (%s)', token => {
    const { res, next } = run(token);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
  test('accepts a valid session and passes its user to the route', () => {
    const { req, next } = run(jwt.sign({ id: 'test', role: 'admin' }, secret));
    expect(req.user.id).toBe('test');
    expect(next).toHaveBeenCalledTimes(1);
  });
});
