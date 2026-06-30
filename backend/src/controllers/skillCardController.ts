import { Response } from 'express';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { db } from '../config/db';
import { AuthRequest } from '../middlewares/auth';
import * as ChildModel from '../models/child';

type ChildType = 'VERBAL' | 'NON_VERBAL';

const cairoDateFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

const getCairoWeekKey = (value: Date | string) => {
    const parts = cairoDateFormatter.formatToParts(new Date(value));
    const year = Number(parts.find(part => part.type === 'year')?.value);
    const month = Number(parts.find(part => part.type === 'month')?.value);
    const day = Number(parts.find(part => part.type === 'day')?.value);
    const localDate = new Date(Date.UTC(year, month - 1, day));
    const mondayOffset = (localDate.getUTCDay() + 6) % 7;
    localDate.setUTCDate(localDate.getUTCDate() - mondayOffset);
    return localDate.toISOString().slice(0, 10);
};

type ChildAccessResult =
    | { child: ChildModel.Child }
    | { error: 403 | 404; message: string };

const ensureChildAccess = async (req: AuthRequest, childId: number): Promise<ChildAccessResult> => {
    const child = await ChildModel.getChildById(childId);
    if (!child) return { error: 404, message: 'Child not found' } as const;
    if (req.user!.role !== 'ADMIN' && child.parent_id !== req.user!.id) {
        return { error: 403, message: 'Access denied' } as const;
    }
    return { child };
};

const getCategoryLinks = async (cardId: number) => {
    const [rows] = await db.execute<RowDataPacket[]>(`
        SELECT ecg.category_id, ecg.sort_order, gc.name, gc.description,
               gc.repeat_count, gc.mode, g.id AS game_id, g.name AS game_name
        FROM educational_card_games ecg
        JOIN game_categories gc ON gc.id = ecg.category_id
        JOIN games g ON g.id = gc.game_id
        WHERE ecg.card_id = ?
        ORDER BY ecg.sort_order ASC, ecg.id ASC
    `, [cardId]);
    return rows;
};

const replaceCategoryLinks = async (
    connection: Awaited<ReturnType<typeof db.getConnection>>,
    cardId: number,
    rawCategoryIds: unknown,
) => {
    const categoryIds = Array.isArray(rawCategoryIds)
        ? rawCategoryIds.map(Number).filter(Number.isInteger)
        : [];
    if (categoryIds.length === 0) throw new Error('At least one game category is required');

    const placeholders = categoryIds.map(() => '?').join(',');
    const [categories] = await connection.execute<RowDataPacket[]>(
        `SELECT id FROM game_categories WHERE id IN (${placeholders})`,
        categoryIds,
    );
    if (categories.length !== new Set(categoryIds).size) throw new Error('One or more game categories are invalid');

    await connection.execute('DELETE FROM educational_card_games WHERE card_id = ?', [cardId]);
    for (let index = 0; index < categoryIds.length; index++) {
        await connection.execute(
            'INSERT INTO educational_card_games (card_id, category_id, sort_order) VALUES (?, ?, ?)',
            [cardId, categoryIds[index], index],
        );
    }
};

export const listAdminCards = async (_req: AuthRequest, res: Response) => {
    try {
        const [cards] = await db.execute<RowDataPacket[]>(
            'SELECT * FROM educational_cards ORDER BY child_type, sequence_order, id',
        );
        const result = await Promise.all(cards.map(async card => ({
            ...card,
            categories: await getCategoryLinks(card.id),
        })));
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: 'Failed to load educational cards', error });
    }
};

export const createCard = async (req: AuthRequest, res: Response) => {
    const image = req.files && !Array.isArray(req.files) ? req.files.image?.[0] : undefined;
    const audio = req.files && !Array.isArray(req.files) ? req.files.audio?.[0] : undefined;
    const { titleAr, description, childType, sequenceOrder } = req.body;
    if (!titleAr || !image || !audio || !['VERBAL', 'NON_VERBAL', 'BOTH'].includes(childType)) {
        return res.status(400).json({ message: 'Title, image, audio, and valid child type are required' });
    }

    const connection = await db.getConnection();
    try {
        const categoryIds = JSON.parse(req.body.categoryIds || '[]');
        await connection.beginTransaction();
        const [insert] = await connection.execute<ResultSetHeader>(`
            INSERT INTO educational_cards
                (title_ar, description, image_url, audio_url, child_type, sequence_order, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
            titleAr,
            description || null,
            `/uploads/skill-cards/${image.filename}`,
            `/uploads/skill-cards/${audio.filename}`,
            childType,
            Number(sequenceOrder) || 0,
            req.body.isActive !== 'false',
        ]);
        await replaceCategoryLinks(connection, insert.insertId, categoryIds);
        await connection.commit();
        res.status(201).json({ id: insert.insertId });
    } catch (error) {
        await connection.rollback();
        res.status(400).json({ message: error instanceof Error ? error.message : 'Failed to create card' });
    } finally {
        connection.release();
    }
};

export const updateCard = async (req: AuthRequest, res: Response) => {
    const cardId = Number(req.params.id);
    const files = req.files && !Array.isArray(req.files) ? req.files : {};
    const connection = await db.getConnection();
    try {
        const categoryIds = JSON.parse(req.body.categoryIds || '[]');
        await connection.beginTransaction();
        const fields = [
            'title_ar = ?',
            'description = ?',
            'child_type = ?',
            'sequence_order = ?',
            'is_active = ?',
        ];
        const values: unknown[] = [
            req.body.titleAr,
            req.body.description || null,
            req.body.childType,
            Number(req.body.sequenceOrder) || 0,
            req.body.isActive !== 'false',
        ];
        if (files.image?.[0]) {
            fields.push('image_url = ?');
            values.push(`/uploads/skill-cards/${files.image[0].filename}`);
        }
        if (files.audio?.[0]) {
            fields.push('audio_url = ?');
            values.push(`/uploads/skill-cards/${files.audio[0].filename}`);
        }
        values.push(cardId);
        const [result] = await connection.execute<ResultSetHeader>(
            `UPDATE educational_cards SET ${fields.join(', ')} WHERE id = ?`,
            values,
        );
        if (!result.affectedRows) throw new Error('Card not found');
        await replaceCategoryLinks(connection, cardId, categoryIds);
        await connection.commit();
        res.json({ message: 'Card updated' });
    } catch (error) {
        await connection.rollback();
        res.status(400).json({ message: error instanceof Error ? error.message : 'Failed to update card' });
    } finally {
        connection.release();
    }
};

export const deactivateCard = async (req: AuthRequest, res: Response) => {
    try {
        const [result] = await db.execute<ResultSetHeader>(
            'UPDATE educational_cards SET is_active = FALSE WHERE id = ?',
            [Number(req.params.id)],
        );
        if (!result.affectedRows) return res.status(404).json({ message: 'Card not found' });
        res.json({ message: 'Card deactivated' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to deactivate card', error });
    }
};

const buildChildSession = async (childId: number, childType: ChildType) => {
    const [cards] = await db.execute<RowDataPacket[]>(`
        SELECT * FROM educational_cards
        WHERE is_active = TRUE AND (child_type = ? OR child_type = 'BOTH')
        ORDER BY sequence_order ASC, id ASC
    `, [childType]);

    let [progress] = await db.execute<RowDataPacket[]>(
        'SELECT * FROM child_card_progress WHERE child_id = ? ORDER BY opened_at ASC',
        [childId],
    );

    const currentWeek = getCairoWeekKey(new Date());
    const progressThisWeek = progress.filter(row => getCairoWeekKey(row.opened_at) === currentWeek);
    const weeklyCardIds = Array.from(new Set(progressThisWeek.map(row => row.card_id)));

    let currentProgress = progress.find(row => row.status === 'OPENED');
    let current = null;
    if (currentProgress) {
        const activeCardId = currentProgress.card_id;
        current = cards.find(card => card.id === activeCardId) || null;
    }
    let weeklyLocked = false;
    let canRetakeWeekly = false;

    if (!current) {
        if (weeklyCardIds.length === 3) {
            // Check if we are in an active retake cycle
            const attemptCounts = weeklyCardIds.map(id => progress.filter(p => p.card_id === id).length);
            const maxAttempts = Math.max(...attemptCounts);
            const minAttempts = Math.min(...attemptCounts);

            const allCompleted = weeklyCardIds.every(id => {
                const latest = progress.filter(p => p.card_id === id).slice(-1)[0];
                return latest && latest.status === 'COMPLETED';
            });

            if (maxAttempts > minAttempts) {
                // Retrieve the sorted sequence of weekly cards to keep progression
                const sortedWeeklyCards = cards.filter(c => weeklyCardIds.includes(c.id));
                const nextCardToOpen = sortedWeeklyCards.find(c => {
                    const count = progress.filter(p => p.card_id === c.id).length;
                    return count < maxAttempts;
                });

                if (nextCardToOpen) {
                    await db.execute(
                        'INSERT INTO child_card_progress (child_id, card_id, status) VALUES (?, ?, "OPENED")',
                        [childId, nextCardToOpen.id]
                    );

                    const [reloadedProgress] = await db.execute<RowDataPacket[]>(
                        'SELECT * FROM child_card_progress WHERE child_id = ? ORDER BY opened_at ASC',
                        [childId]
                    );
                    progress = reloadedProgress;
                    currentProgress = progress.find(row => row.status === 'OPENED');
                    if (currentProgress) {
                        const activeCardId = currentProgress.card_id;
                        current = cards.find(card => card.id === activeCardId) || null;
                    } else {
                        current = null;
                    }
                }
            } else if (allCompleted) {
                weeklyLocked = true;
                canRetakeWeekly = true;
            } else {
                weeklyLocked = true;
            }
        } else {
            // Still under the 3 distinct cards limit for this week. Open the next brand-new card.
            const next = cards.find(card => !progress.some(p => p.card_id === card.id));
            if (next) {
                await db.execute(
                    'INSERT INTO child_card_progress (child_id, card_id, status) VALUES (?, ?, "OPENED")',
                    [childId, next.id]
                );

                const [reloadedProgress] = await db.execute<RowDataPacket[]>(
                    'SELECT * FROM child_card_progress WHERE child_id = ? ORDER BY opened_at ASC',
                    [childId]
                );
                progress = reloadedProgress;
                currentProgress = progress.find(row => row.status === 'OPENED');
                if (currentProgress) {
                    const activeCardId = currentProgress.card_id;
                    current = cards.find(card => card.id === activeCardId) || null;
                } else {
                    current = null;
                }
            } else {
                // No more active cards remaining in the system.
                weeklyLocked = false;
            }
        }
    }

    let currentCard = null;
    if (current && currentProgress) {
        const [gameProgress] = await db.execute<RowDataPacket[]>(
            'SELECT * FROM child_card_game_progress WHERE card_progress_id = ?',
            [currentProgress.id],
        );
        const gameProgressByCategory = new Map(gameProgress.map(row => [row.category_id, row]));
        currentCard = {
            ...current,
            progress: currentProgress,
            categories: (await getCategoryLinks(current.id)).map(category => ({
                ...category,
                progress: gameProgressByCategory.get(category.category_id) || null,
            })),
        };
    }

    // Deduplicate completed cards returned to the mobile app
    const completedMap = new Map<number, any>();
    progress
        .filter(row => row.status === 'COMPLETED')
        .forEach(row => {
            const card = cards.find(candidate => candidate.id === row.card_id);
            if (card) {
                completedMap.set(card.id, { ...card, progress: row });
            }
        });
    const completed = Array.from(completedMap.values());

    return {
        currentCard,
        completedCards: completed,
        weekly: {
            opened: weeklyCardIds.length,
            limit: 3,
            remaining: Math.max(0, 3 - weeklyCardIds.length),
            locked: weeklyLocked,
            canRetakeWeekly,
            weekKey: currentWeek,
        },
    };
};

export const getChildSession = async (req: AuthRequest, res: Response) => {
    const childId = Number(req.params.childId);
    const access = await ensureChildAccess(req, childId);
    if ('error' in access) return res.status(access.error).json({ message: access.message });
    try {
        res.json(await buildChildSession(childId, access.child.type));
    } catch (error) {
        res.status(500).json({ message: 'Failed to load skill-card session', error });
    }
};

const ensureCurrentCard = async (childId: number, cardId: number) => {
    const [rows] = await db.execute<RowDataPacket[]>(
        'SELECT id FROM child_card_progress WHERE child_id = ? AND card_id = ? AND status = "OPENED"',
        [childId, cardId],
    );
    return rows.length > 0;
};

export const completeAudio = async (req: AuthRequest, res: Response) => {
    const childId = Number(req.params.childId);
    const cardId = Number(req.params.cardId);
    const access = await ensureChildAccess(req, childId);
    if ('error' in access) return res.status(access.error).json({ message: access.message });

    const [progressRows] = await db.execute<RowDataPacket[]>(
        'SELECT id FROM child_card_progress WHERE child_id = ? AND card_id = ? AND status = "OPENED"',
        [childId, cardId],
    );
    if (progressRows.length === 0) return res.status(409).json({ message: 'Card is not active' });
    const progressId = progressRows[0].id;

    await db.execute(`
        UPDATE child_card_progress
        SET audio_completed_at = COALESCE(audio_completed_at, CURRENT_TIMESTAMP)
        WHERE id = ?
    `, [progressId]);
    res.json({ message: 'Audio completed' });
};

export const addTimingWarning = async (req: AuthRequest, res: Response) => {
    const childId = Number(req.params.childId);
    const cardId = Number(req.params.cardId);
    const categoryId = Number(req.params.categoryId);
    const access = await ensureChildAccess(req, childId);
    if ('error' in access) return res.status(access.error).json({ message: access.message });

    const [progressRows] = await db.execute<RowDataPacket[]>(
        'SELECT id FROM child_card_progress WHERE child_id = ? AND card_id = ? AND status = "OPENED"',
        [childId, cardId],
    );
    if (progressRows.length === 0) return res.status(409).json({ message: 'Card is not active' });
    const progressId = progressRows[0].id;

    await db.execute(`
        INSERT INTO child_card_game_progress
            (child_id, card_id, card_progress_id, category_id, timing_warning_count)
        VALUES (?, ?, ?, ?, 1)
        ON DUPLICATE KEY UPDATE timing_warning_count = timing_warning_count + 1
    `, [childId, cardId, progressId, categoryId]);

    await db.execute(`
        UPDATE child_card_progress
        SET timing_warning_count = timing_warning_count + 1
        WHERE id = ?
    `, [progressId]);
    res.json({ message: 'Warning recorded' });
};

export const completeCategory = async (req: AuthRequest, res: Response) => {
    const childId = Number(req.params.childId);
    const cardId = Number(req.params.cardId);
    const categoryId = Number(req.params.categoryId);
    const access = await ensureChildAccess(req, childId);
    if ('error' in access) return res.status(access.error).json({ message: access.message });

    const [progressRows] = await db.execute<RowDataPacket[]>(
        'SELECT id, audio_completed_at FROM child_card_progress WHERE child_id = ? AND card_id = ? AND status = "OPENED"',
        [childId, cardId],
    );
    if (progressRows.length === 0) return res.status(409).json({ message: 'Card is not active' });
    const currentProgress = progressRows[0];

    if (!currentProgress.audio_completed_at) {
        return res.status(409).json({ message: 'Listen to the full card audio first' });
    }

    const links = await getCategoryLinks(cardId);
    const targetIndex = links.findIndex(link => link.category_id === categoryId);
    if (targetIndex === -1) return res.status(400).json({ message: 'Category is not linked to this card' });

    const [completedRows] = await db.execute<RowDataPacket[]>(
        'SELECT category_id FROM child_card_game_progress WHERE card_progress_id = ? AND completed_at IS NOT NULL',
        [currentProgress.id],
    );
    const completedIds = new Set(completedRows.map(row => row.category_id));
    if (links.slice(0, targetIndex).some(link => !completedIds.has(link.category_id))) {
        return res.status(409).json({ message: 'Complete previous categories first' });
    }

    await db.execute(`
        INSERT INTO child_card_game_progress (child_id, card_id, card_progress_id, category_id, completed_at)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON DUPLICATE KEY UPDATE completed_at = COALESCE(completed_at, CURRENT_TIMESTAMP)
    `, [childId, cardId, currentProgress.id, categoryId]);

    completedIds.add(categoryId);
    const cardCompleted = links.every(link => completedIds.has(link.category_id));
    if (cardCompleted) {
        await db.execute(`
            UPDATE child_card_progress
            SET status = 'COMPLETED', completed_at = COALESCE(completed_at, CURRENT_TIMESTAMP)
            WHERE id = ?
        `, [currentProgress.id]);
    }
    res.json({ cardCompleted, session: await buildChildSession(childId, access.child.type) });
};

export const uploadRecording = async (req: AuthRequest, res: Response) => {
    const childId = Number(req.params.childId);
    const cardId = Number(req.params.cardId);
    const access = await ensureChildAccess(req, childId);
    if ('error' in access) return res.status(access.error).json({ message: access.message });
    if (access.child.type !== 'VERBAL') return res.status(400).json({ message: 'Recordings are only enabled for verbal children' });
    if (!req.file) return res.status(400).json({ message: 'Audio file is required' });

    const [progressRows] = await db.execute<RowDataPacket[]>(
        'SELECT id FROM child_card_progress WHERE child_id = ? AND card_id = ? AND status = "OPENED"',
        [childId, cardId],
    );
    if (progressRows.length === 0) return res.status(409).json({ message: 'Card is not active' });
    const progressId = progressRows[0].id;

    const audioUrl = `/uploads/skill-card-recordings/${req.file.filename}`;
    await db.execute<ResultSetHeader>(
        'INSERT INTO child_card_recordings (child_id, card_id, card_progress_id, audio_url) VALUES (?, ?, ?, ?)',
        [childId, cardId, progressId, audioUrl],
    );
    res.status(201).json({ id: progressId, audioUrl });
};

export const retakeWeeklySession = async (req: AuthRequest, res: Response) => {
    const childId = Number(req.params.childId);
    const access = await ensureChildAccess(req, childId);
    if ('error' in access) return res.status(access.error).json({ message: access.message });

    try {
        const [progressRows] = await db.execute<RowDataPacket[]>(
            'SELECT * FROM child_card_progress WHERE child_id = ? ORDER BY opened_at ASC',
            [childId]
        );

        const currentWeek = getCairoWeekKey(new Date());
        const progressThisWeek = progressRows.filter(row => getCairoWeekKey(row.opened_at) === currentWeek);
        const weeklyCardIds = Array.from(new Set(progressThisWeek.map(row => row.card_id)));

        if (weeklyCardIds.length < 3) {
            return res.status(400).json({ message: 'Weekly session is not fully completed yet' });
        }

        // Check if all weekly cards are completed in their latest attempts
        const allCompleted = weeklyCardIds.every(id => {
            const latest = progressRows.filter(p => p.card_id === id).slice(-1)[0];
            return latest && latest.status === 'COMPLETED';
        });

        if (!allCompleted) {
            return res.status(400).json({ message: 'All weekly cards must be completed before retaking' });
        }

        // Verify no card is currently OPENED
        const hasOpened = progressRows.some(row => row.status === 'OPENED');
        if (hasOpened) {
            return res.status(409).json({ message: 'A card attempt is already active' });
        }

        // Get active cards for this child to determine the sequence order
        const [cards] = await db.execute<RowDataPacket[]>(`
            SELECT * FROM educational_cards
            WHERE is_active = TRUE AND (child_type = ? OR child_type = 'BOTH')
            ORDER BY sequence_order ASC, id ASC
        `, [access.child.type]);

        const firstWeeklyCard = cards.find(c => weeklyCardIds.includes(c.id));
        if (!firstWeeklyCard) {
            return res.status(404).json({ message: 'No cards found to retake' });
        }

        // Start a new OPENED attempt for the first card of the week
        await db.execute(
            'INSERT INTO child_card_progress (child_id, card_id, status) VALUES (?, ?, "OPENED")',
            [childId, firstWeeklyCard.id]
        );

        res.json({ message: 'Retake started', session: await buildChildSession(childId, access.child.type) });
    } catch (error) {
        res.status(500).json({ message: 'Failed to retake weekly session', error });
    }
};

export const getChildReport = async (req: AuthRequest, res: Response) => {
    const childId = Number(req.params.childId);
    const access = await ensureChildAccess(req, childId);
    if ('error' in access) return res.status(access.error).json({ message: access.message });
    try {
        const [progressRows] = await db.execute<RowDataPacket[]>(`
            SELECT ccp.*, ec.title_ar, ec.description, ec.image_url, ec.audio_url, ec.child_type, ec.sequence_order
            FROM child_card_progress ccp
            JOIN educational_cards ec ON ec.id = ccp.card_id
            WHERE ccp.child_id = ?
            ORDER BY ccp.card_id ASC, ccp.opened_at ASC
        `, [childId]);

        const attemptsByCard = new Map<number, any[]>();
        for (const row of progressRows) {
            const list = attemptsByCard.get(row.card_id) || [];
            list.push(row);
            attemptsByCard.set(row.card_id, list);
        }

        const cardsResult = [];
        for (const [cardId, attempts] of attemptsByCard.entries()) {
            const firstRow = attempts[0];
            const cardMetadata = {
                card_id: cardId,
                title_ar: firstRow.title_ar,
                image_url: firstRow.image_url,
                description: firstRow.description,
                audio_url: firstRow.audio_url,
                child_type: firstRow.child_type,
                sequence_order: firstRow.sequence_order
            };

            const processedAttempts = [];
            let prevPerformance: number | null = null;

            for (let i = 0; i < attempts.length; i++) {
                const att = attempts[i];
                
                let durationSeconds = null;
                if (att.completed_at && att.opened_at) {
                    durationSeconds = Math.round(
                        (new Date(att.completed_at).getTime() - new Date(att.opened_at).getTime()) / 1000
                    );
                }

                const [games] = await db.execute<RowDataPacket[]>(`
                    SELECT ecg.sort_order, gc.id AS category_id, gc.name, g.name AS game_name,
                           ccgp.completed_at, COALESCE(ccgp.timing_warning_count, 0) AS timing_warning_count
                    FROM educational_card_games ecg
                    JOIN game_categories gc ON gc.id = ecg.category_id
                    JOIN games g ON g.id = gc.game_id
                    LEFT JOIN child_card_game_progress ccgp
                        ON ccgp.card_progress_id = ? AND ccgp.category_id = ecg.category_id
                    WHERE ecg.card_id = ?
                    ORDER BY ecg.sort_order
                `, [att.id, cardId]);

                const [recordings] = await db.execute<RowDataPacket[]>(
                    'SELECT id, audio_url, created_at FROM child_card_recordings WHERE card_progress_id = ? ORDER BY created_at DESC',
                    [att.id]
                );

                const performancePercentage = Math.max(0, 100 - (att.timing_warning_count * 10));

                let enhancement = null;
                if (prevPerformance !== null) {
                    enhancement = performancePercentage - prevPerformance;
                }
                prevPerformance = performancePercentage;

                processedAttempts.push({
                    attempt_id: att.id,
                    status: att.status,
                    opened_at: att.opened_at,
                    completed_at: att.completed_at,
                    duration_seconds: durationSeconds,
                    timing_warning_count: att.timing_warning_count,
                    performance_percentage: performancePercentage,
                    performance_enhancement: enhancement,
                    games,
                    recordings
                });
            }

            processedAttempts.reverse();

            cardsResult.push({
                ...cardMetadata,
                attempts: processedAttempts
            });
        }

        cardsResult.sort((a, b) => a.sequence_order - b.sequence_order);

        res.json({ child: access.child, cards: cardsResult });
    } catch (error) {
        res.status(500).json({ message: 'Failed to load child report', error });
    }
};
