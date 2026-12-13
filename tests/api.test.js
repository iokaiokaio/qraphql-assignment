import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import request from 'supertest';
import { describe, it, before, after } from 'node:test';

const API_URL = 'http://localhost:4000';

let serverProcess;

describe('GraphQL API', () => {
    before(async () => {
        serverProcess = spawn('node', ['./app.js'], {
            stdio: 'inherit'
        });

        // Wait until the API is ready
        let ready = false;

        for (let i = 0; i < 30; i++) {
            try {
                await request(API_URL)
                    .post('/graphql')
                    .send({ query: '{ __typename }' })
                    .expect(200)
                    .expect(response => {
                        assert.equal(response.body.data.__typename, 'Query');
                    });

                ready = true;
                break;
            } catch {
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }

        if (!ready) {
            throw new Error('API server did not start');
        }
    });

    after(async () => {
        if (serverProcess && serverProcess.exitCode === null) {
            serverProcess.kill('SIGTERM');
            await once(serverProcess, 'exit');
        }
    });

    it('should respond to a GraphQL request', async () => {
        const response = await request(API_URL)
            .post('/graphql')
            .send({ query: '{ __typename }' });

        // The API should return a successful HTTP response
        assert.equal(response.status, 200);
        assert.deepEqual(response.body, {
            data: {
                __typename: 'Query'
            }
        });
    });
});