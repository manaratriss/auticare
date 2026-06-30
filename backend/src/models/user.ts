// import { db } from '../config/db';
// import { RowDataPacket, ResultSetHeader } from 'mysql2';

// export interface User {
//     id: number;
//     name: string;
//     email: string;
//     password_hash: string;
//     role: 'ADMIN' | 'PARENT' | 'SUPERVISOR';
//     reset_token?: string | null;      // تمت إضافته
//     reset_token_expires?: Date | null; // تمت إضافته
//     created_at?: Date;
//     updated_at?: Date;
// }

// export const findUserByEmail = async (email: string): Promise<User | null> => {
//     const [rows] = await db.execute<RowDataPacket[]>('SELECT * FROM users WHERE email = ?', [email]);
//     if (rows.length === 0) return null;
//     return rows[0] as User;
// };

// export const findUserById = async (id: number): Promise<User | null> => {
//     const [rows] = await db.execute<RowDataPacket[]>('SELECT * FROM users WHERE id = ?', [id]);
//     if (rows.length === 0) return null;
//     return rows[0] as User;
// };

// // هذه الدالة الجديدة للبحث عن المستخدم بالـ Token
// export const findUserByResetToken = async (token: string): Promise<User | null> => {
//     const [rows] = await db.execute<RowDataPacket[]>(
//         'SELECT * FROM users WHERE reset_token = ?', 
//         [token]
//     );
//     if (rows.length === 0) return null;
//     return rows[0] as User;
// };

// // هذه الدالة الجديدة لتحديث كلمة المرور
// export const updatePassword = async (id: number, newPasswordHash: string): Promise<void> => {
//     await db.execute(
//         'UPDATE users SET password_hash = ? WHERE id = ?',
//         [newPasswordHash, id]
//     );
// };

// export const createUser = async (user: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> => {
//     const [result] = await db.execute<ResultSetHeader>(
//         'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
//         [user.name, user.email, user.password_hash, user.role]
//     );

//     return {
//         id: result.insertId,
//         ...user
//     };
// };

// export const updateResetToken = async (id: number, token: string | null, expires: Date | null): Promise<void> => {
//     await db.execute(
//         'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?',
//         [token, expires, id]
//     );
// };

import { db } from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface User {
    id: number;
    name: string;
    email: string;
    password_hash: string;
    role: 'ADMIN' | 'PARENT' | 'SUPERVISOR';
    reset_token?: string | null;
    reset_token_expires?: Date | null;
    reset_code?: string | null;
    reset_code_expires?: Date | null;
    created_at?: Date;
    updated_at?: Date;
}

export const findUserByEmail = async (email: string): Promise<User | null> => {
    const [rows] = await db.execute<RowDataPacket[]>('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return null;
    return rows[0] as User;
};

export const findUserById = async (id: number): Promise<User | null> => {
    const [rows] = await db.execute<RowDataPacket[]>('SELECT * FROM users WHERE id = ?', [id]);
    if (rows.length === 0) return null;
    return rows[0] as User;
};

export const findUserByResetToken = async (token: string): Promise<User | null> => {
    const [rows] = await db.execute<RowDataPacket[]>(
        'SELECT * FROM users WHERE reset_token = ?', [token]
    );
    if (rows.length === 0) return null;
    return rows[0] as User;
};

export const findUserByResetCode = async (code: string): Promise<User | null> => {
    const [rows] = await db.execute<RowDataPacket[]>(
        'SELECT * FROM users WHERE reset_code = ? AND reset_code_expires > NOW()',
        [code]
    );
    if (rows.length === 0) return null;
    return rows[0] as User;
};

export const updatePassword = async (id: number, newPasswordHash: string): Promise<void> => {
    await db.execute('UPDATE users SET password_hash = ? WHERE id = ?', [newPasswordHash, id]);
};

export const updateResetCode = async (id: number, code: string | null, expires: Date | null): Promise<void> => {
    await db.execute(
        'UPDATE users SET reset_code = ?, reset_code_expires = ? WHERE id = ?',
        [code, expires, id]
    );
};

export const createUser = async (user: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> => {
    const [result] = await db.execute<ResultSetHeader>(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [user.name, user.email, user.password_hash, user.role]
    );
    return { id: result.insertId, ...user };
};

export const updateResetToken = async (id: number, token: string | null, expires: Date | null): Promise<void> => {
    await db.execute(
        'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?',
        [token, expires, id]
    );
};