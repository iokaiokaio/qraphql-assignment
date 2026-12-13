import { v4 as uuidv4 } from 'uuid'
import { pool } from './mariadb.js'

const formatDateTime = (value) => {
    if (!value) return null
    if (value instanceof Date) return value.toISOString().replace('T', ' ').replace('.000Z', '')
    return String(value)
}

const normalizeTodo = (todo) => {
    if (!todo) return null
    return {
        ...todo,
        dueDate: formatDateTime(todo.dueDate),
        createdAt: formatDateTime(todo.createdAt),
        updatedAt: formatDateTime(todo.updatedAt)
    }
}

export const getAllTodoItems = async () => {
    let conn

    try {
        conn = await pool.getConnection()
        const rows = await conn.query(
            'SELECT id, title, description, state, dueDate, createdAt, updatedAt FROM todoitems ORDER BY createdAt DESC'
        )
        return rows.map(normalizeTodo)
    } catch (error) {
        console.error('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
}

export const getTodoItemById = async (id) => {
    let conn

    try {
        conn = await pool.getConnection()
        const rows = await conn.query(
            'SELECT id, title, description, state, dueDate, createdAt, updatedAt FROM todoitems WHERE id = ?',
            [id]
        )
        return normalizeTodo(rows[0])
    } catch (error) {
        console.error('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
}

export const addTodoItem = async (input) => {
    let conn

    try {
        conn = await pool.getConnection()
        const id = uuidv4()
        const state = input.state || 'todo'
        const description = input.description ?? null
        const dueDate = input.dueDate || null

        const result = await conn.query(
            'INSERT INTO todoitems (id, title, description, state, dueDate, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
            [id, input.title, description, state, dueDate]
        )
        if (result.affectedRows !== 1) throw new Error('Todo item insertion failed')
        await conn.commit()

        return await getTodoItemById(id)
    } catch (error) {
        console.error('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
}

export const updateTodoItem = async (id, input) => {
    let conn

    try {
        conn = await pool.getConnection()
        const fields = []
        const values = []

        if (input.title !== undefined) {
            fields.push('title = ?')
            values.push(input.title)
        }
        if (input.description !== undefined) {
            fields.push('description = ?')
            values.push(input.description)
        }
        if (input.state !== undefined) {
            fields.push('state = ?')
            values.push(input.state)
        }
        if (input.dueDate !== undefined) {
            fields.push('dueDate = ?')
            values.push(input.dueDate || null)
        }

        if (fields.length === 0) return await getTodoItemById(id)

        fields.push('updatedAt = NOW()')
        values.push(id)
        await conn.query(
            `UPDATE todoitems SET ${fields.join(', ')} WHERE id = ?`,
            values
        )
        await conn.commit()

        // Read back the row to distinguish an unchanged update from a missing ID.
        return await getTodoItemById(id)
    } catch (error) {
        console.error('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
}

export const deleteTodoItem = async (id) => {
    let conn

    try {
        conn = await pool.getConnection()
        const result = await conn.query('DELETE FROM todoitems WHERE id = ?', [id])
        await conn.commit()
        return result.affectedRows > 0
    } catch (error) {
        console.error('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
}
