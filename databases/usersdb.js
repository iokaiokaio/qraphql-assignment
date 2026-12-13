import {pool} from './mariadb.js'
import { v4 as uuidv4 } from 'uuid'

export const getAllUsers = async () => {
    let conn

    try {
        conn = await pool.getConnection()

        const rows = await conn.query(
            'SELECT id, name FROM users',
        )
        return rows.length > 0 ? rows : null
    } catch (error) {
        console.error('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release();
    }
}

export const getUserById = async (id) => {
    let conn

    try {
        conn = await pool.getConnection()

        const rows = await conn.query(
            'SELECT id, name FROM users WHERE id = ?', [id]
        )

        return rows.length > 0 ? rows[0] : null  
    } catch (error) {
        console.error('Database error:', error);
        throw error;
    } finally {
        if (conn) conn.release();
    }
};

export const addUser = async (newUser) => {
    let conn

    try {
        conn = await pool.getConnection()
        const newId = uuidv4()
        const newUserData = {
            id: newId,
            name: newUser.name
        }

        const result = await conn.query(
            'INSERT INTO users (id, name) VALUES (?, ?)',
            [newUserData.id, newUserData.name ]
        )
        if (result.affectedRows !== 1) {
            throw new Error('User insertion failed')
        }
        await conn.commit()

        return newUserData
    } catch (error) {
        console.log('Database error:', error)
        throw error
    } finally {
        if (conn) conn.release()
    }
}

/*
// Update an existing user
export const updateUser = async (id, data) => {
    let conn;

    try {
        conn = await pool.getConnection();

        const result = await conn.query(
            'UPDATE users SET name = ? WHERE id = ?',
            [data.name, id]
        );

        return result.affectedRows > 0;

    } catch (error) {
        console.error('Database error:', error);
        throw error;

    } finally {
        if (conn) conn.release();
    }
};


// Delete a user by ID
export const deleteUserById = async (id) => {
    let conn;

    try {
        conn = await pool.getConnection();

        const result = await conn.query(
            'DELETE FROM users WHERE id = ?',
            [id]
        );

        return result.affectedRows > 0;

    } catch (error) {
        console.error('Database error:', error);
        throw error;

    } finally {
        if (conn) conn.release();
    }
};
*/