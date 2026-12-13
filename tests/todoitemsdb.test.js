import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';

let selectedTodo = null;

const connection = {
    query: async (sql) => {
        if (sql.startsWith('UPDATE todoitems')) return { affectedRows: 0 };
        if (sql.startsWith('SELECT')) return selectedTodo ? [selectedTodo] : [];
        throw new Error(`Unexpected SQL query: ${sql}`);
    },
    commit: async () => {},
    release: () => {}
};

mock.module('../databases/mariadb.js', {
    exports: {
        pool: {
            getConnection: async () => connection
        }
    }
});

const { updateTodoItem } = await import('../databases/todoitemsdb.js');

describe('updateTodoItem', () => {
    beforeEach(() => {
        selectedTodo = null;
    });

    it('returns an existing row when the submitted values did not change it', async () => {
        selectedTodo = {
            id: 'todo-id',
            title: 'Existing title',
            description: null,
            state: 'todo',
            dueDate: null,
            createdAt: '2026-01-01 10:00:00',
            updatedAt: '2026-01-01 10:00:00'
        };

        const result = await updateTodoItem('todo-id', { title: 'Existing title' });

        assert.deepEqual(result, selectedTodo);
    });

    it('returns null when the ID does not exist', async () => {
        const result = await updateTodoItem('missing-id', { title: 'New title' });

        assert.equal(result, null);
    });
});
