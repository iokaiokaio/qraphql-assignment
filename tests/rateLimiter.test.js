import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { rateLimiter } from '../services/rateLimiterService.js';

describe('rateLimiter', () => {
    it('uses the socket address instead of a client-supplied forwarded address', () => {
        const remoteAddress = `test-client-${Date.now()}-${Math.random()}`;

        for (let request = 0; request < 10; request++) {
            const result = rateLimiter({
                headers: { 'x-forwarded-for': `spoofed-${request}` },
                socket: { remoteAddress }
            });

            assert.equal(result.exceeded, false);
        }

        const result = rateLimiter({
            headers: { 'x-forwarded-for': 'different-spoofed-address' },
            socket: { remoteAddress }
        });

        assert.equal(result.exceeded, true);
        assert.equal(result.remaining, 0);
    });
});
