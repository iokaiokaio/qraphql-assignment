import { describe, it, mock, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

// Mock database access
let mockUser = null;
let mockError = null;
beforeEach(() => {
    mockUser = null;
    mockError = null;
});

mock.module('../databases/authdb.js', {
    exports: {
        getAuthUser: async () => {
            if (mockError) throw mockError;
            return mockUser;
        }
    }
});

const SECRET = 'unit-test-only-secret';
process.env.JWT_ACCESS_SECRET = SECRET;

// Import after registering the mock
const { verifyToken } = await import('../services/tokenService.js');

describe('verifyToken', () => {

    it('returns null when authorization header is missing', async () => {
        const result = await verifyToken(null);
        assert.equal(result, null);
    });

    it('returns null for an invalid token', async () => {
        const result = await verifyToken('Bearer invalid-token');
        assert.equal(result, null);
    });

    it('returns null for an empty bearer token', async () => {
        const result = await verifyToken('Bearer   ');
        assert.equal(result, null);
    });

    it('returns null when the user does not exist', async () => {
        mockUser = null;

        const token = jwt.sign(
            { username: 'testuser' },
            SECRET
        );

        const result = await verifyToken(`Bearer ${token}`);

        assert.equal(result, null);
    });

    it('returns user for a valid token and existing user', async () => {
        mockUser = {
            username: 'testuser',
            password: 'hashed-password'
        };

        const token = jwt.sign(
            { username: 'testuser' },
            SECRET
        );

        const result = await verifyToken(`Bearer ${token}`);

        assert.deepEqual(result, { username: 'testuser' });
    });

    it('propagates database errors while looking up a valid token', async () => {
        const token = jwt.sign({ username: 'testuser' }, SECRET);
        const databaseError = new Error('Database unavailable');
        mockError = databaseError;

        await assert.rejects(
            verifyToken(`Bearer ${token}`),
            error => error === databaseError
        );
    });

});