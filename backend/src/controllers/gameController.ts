import { Request, Response } from 'express';
import { db } from '../config/db';
import { ResultSetHeader } from 'mysql2';

export const getGames = async (req: Request, res: Response) => {
    try {
        const [rows] = await db.execute('SELECT * FROM games');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching games', error });
    }
};

// 1. تعديل جلب التصنيفات ليعرض فقط الألعاب غير المخفية بالتطبيق للطفل (is_hidden = 0)
export const getCategories = async (req: Request, res: Response) => {
    const { gameId } = req.params;
    try {
        // الفلتر هنا بيمنع أي لعبة فيها is_hidden = 1 إنها تظهر
        const [rows] = await db.execute(
            'SELECT * FROM game_categories WHERE game_id = ? AND (is_hidden = 0 OR is_hidden IS NULL)', 
            [gameId]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching categories', error });
    }
};

// 2. دالة جديدة تماماً للوحة التحكم (الآدمين) تجلب كل الألعاب (العامة والمخفية معاً)
export const getAllCategoriesForAdmin = async (req: Request, res: Response) => {
    try {
        const [rows] = await db.execute('SELECT * FROM game_categories');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching all categories for admin', error });
    }
};

// 3. تعديل إنشاء تصنيف جديد ليستقبل ويحفظ قيمة الـ isHidden في الداتابيز
export const createCategory = async (req: Request, res: Response) => {
    const { gameId, name, description, repeatCount, mode, isHidden } = req.body;
    try {
        const [result] = await db.execute<ResultSetHeader>(
            'INSERT INTO game_categories (game_id, name, description, repeat_count, mode, is_hidden) VALUES (?, ?, ?, ?, ?, ?)',
            [gameId, name, description, repeatCount || 1, mode || 'AUTO', isHidden ? 1 : 0]
        );
        res.status(201).json({ id: result.insertId, gameId, name, description, repeatCount: repeatCount || 1, mode: mode || 'AUTO', isHidden: !!isHidden });
    } catch (error) {
        res.status(500).json({ message: 'Error creating category', error });
    }
};

// 4. تعديل تحديث التصنيف لتعديل وحفظ حالة الإخفاء أيضاً عند التعديل

// في ملف gameController.ts


// أضيفي هذا السطر قبل جملة الـ db.execute
export const updateCategory = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, description, repeatCount, mode, isHidden } = req.body;

    // تحويل القيمة بشكل قاطع
    const hiddenValue = (isHidden === true || isHidden === 'true' || isHidden === 1) ? 1 : 0;

    // طباعة البيانات في الـ Terminal للتأكد
    console.log("البيانات التي سيتم تحديثها للـ ID رقم:", id, "هي:", { isHidden: isHidden, calculatedValue: hiddenValue });

    try {
        await db.execute(
            'UPDATE game_categories SET name = ?, description = ?, repeat_count = ?, mode = ?, is_hidden = ? WHERE id = ?',
            [name, description, repeatCount, mode, hiddenValue, id]
        );
        res.json({ message: 'تم التحديث بنجاح' });
    } catch (error) {
        console.error("خطأ في قاعدة البيانات:", error);
        res.status(500).json({ message: 'Error updating category', error });
    }
};





export const deleteCategory = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        await db.execute('DELETE FROM game_categories WHERE id = ?', [id]);
        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting category', error });
    }
};

// --- Stages ---

export const getStages = async (req: Request, res: Response) => {
    const { categoryId } = req.params;
    try {
        const [rows] = await db.execute('SELECT * FROM game_stages WHERE category_id = ? ORDER BY sort_order ASC', [categoryId]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stages', error });
    }
};

export const createStage = async (req: Request, res: Response) => {
    const { categoryId, name, sortOrder } = req.body;
    try {
        const [result] = await db.execute<ResultSetHeader>(
            'INSERT INTO game_stages (category_id, name, sort_order) VALUES (?, ?, ?)',
            [categoryId, name, sortOrder || 0]
        );
        res.status(201).json({ id: result.insertId, categoryId, name, sortOrder });
    } catch (error) {
        res.status(500).json({ message: 'Error creating stage', error });
    }
};

export const deleteStage = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        await db.execute('DELETE FROM game_stages WHERE id = ?', [id]);
        res.json({ message: 'Stage deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting stage', error });
    }
};

// --- Items ---

export const getGameItems = async (req: Request, res: Response) => {
    const { categoryId } = req.params;
    try {
        const [rows] = await db.execute('SELECT * FROM game_items WHERE category_id = ?', [categoryId]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching game items', error });
    }
};

export const uploadGameItem = async (req: Request, res: Response) => {
    const { categoryId, stageId } = req.body;
    const file = req.file;

    if (!file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    const imageUrl = `/uploads/games/${file.filename}`;

    try {
        const [result] = await db.execute<ResultSetHeader>(
            'INSERT INTO game_items (category_id, image_url, stage_id) VALUES (?, ?, ?)',
            [categoryId, imageUrl, stageId || null]
        );
        res.status(201).json({ id: result.insertId, categoryId, imageUrl, stageId: stageId || null });
    } catch (error) {
        res.status(500).json({ message: 'Error saving game item', error });
    }
};

export const deleteGameItem = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        // Optionally delete the file from disk here
        await db.execute('DELETE FROM game_items WHERE id = ?', [id]);
        res.json({ message: 'Game item deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting game item', error });
    }
};