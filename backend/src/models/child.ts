import { db } from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface Child {
    id: number;
    parent_id: number;
    name: string;
    dob: Date | string; // Allow string for input
    gender: 'MALE' | 'FEMALE';
    type: 'VERBAL' | 'NON_VERBAL';
    created_at?: Date;
    parent_name?: string;
}

export const createChild = async (child: Omit<Child, 'id' | 'created_at'>): Promise<Child> => {
    const [result] = await db.execute<ResultSetHeader>(
        'INSERT INTO children (parent_id, name, dob, gender, type) VALUES (?, ?, ?, ?, ?)',
        [child.parent_id, child.name, child.dob, child.gender, child.type]
    );

    return {
        id: result.insertId,
        ...child
    };
};

export const getChildrenByParentId = async (parentId: number): Promise<Child[]> => {
    const [rows] = await db.execute<RowDataPacket[]>('SELECT * FROM children WHERE parent_id = ?', [parentId]);
    return rows as Child[];
};

export const getChildById = async (childId: number): Promise<Child | null> => {
    const [rows] = await db.execute<RowDataPacket[]>('SELECT * FROM children WHERE id = ?', [childId]);
    if (rows.length === 0) return null;
    return rows[0] as Child;
};

export const updateChild = async (id: number, updates: Partial<Child>): Promise<boolean> => {
    // Simple dynamic update builder could be better, but basic for now
    // We only allow updating name, dob, gender, type
    const fields = [];
    const values = [];
    if (updates.name) { fields.push('name = ?'); values.push(updates.name); }
    if (updates.dob) { fields.push('dob = ?'); values.push(updates.dob); }
    if (updates.gender) { fields.push('gender = ?'); values.push(updates.gender); }
    if (updates.type) { fields.push('type = ?'); values.push(updates.type); }

    if (fields.length === 0) return false;

    values.push(id);

    const [result] = await db.execute<ResultSetHeader>(
        `UPDATE children SET ${fields.join(', ')} WHERE id = ?`,
        values
    );

    return result.affectedRows > 0;
};

export const getAllChildren = async (): Promise<Child[]> => {
    const [rows] = await db.execute<RowDataPacket[]>(
        'SELECT c.*, u.name AS parent_name FROM children c JOIN users u ON c.parent_id = u.id ORDER BY c.created_at DESC'
    );
    return rows as Child[];
};

export const deleteChild = async (id: number): Promise<boolean> => {
    const [result] = await db.execute<ResultSetHeader>('DELETE FROM children WHERE id = ?', [id]);
    return result.affectedRows > 0;
};
