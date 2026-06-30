import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { db } from '../config/db';
import { RowDataPacket } from 'mysql2';
import * as ScoringModel from '../models/scoring';
import * as xlsx from 'xlsx';
import * as fs from 'fs';

interface QuestionRow {
    [key: string]: string;
}

export const createVersion = async (req: AuthRequest, res: Response) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Name required' });
    try {
        const version = await ScoringModel.createVersion(name);
        res.status(201).json(version);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const activateVersion = async (req: AuthRequest, res: Response) => {
    const { id } = req.body;
    try {
        await ScoringModel.activateVersion(id);
        res.json({ message: 'Version activated' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const addQuestion = async (req: AuthRequest, res: Response) => {
    const { subscaleId, textAr, order } = req.body;
    try {
        const q = await ScoringModel.createQuestion(subscaleId, textAr, order);
        res.status(201).json(q);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const addScoringConversion = async (req: AuthRequest, res: Response) => {
    const { versionId, subscaleId, rawMin, rawMax, weightedScore } = req.body;
    try {
        const c = await ScoringModel.createScoringConversion({
            version_id: versionId,
            subscale_id: subscaleId,
            raw_min: rawMin,
            raw_max: rawMax,
            weighted_score: weightedScore
        });
        res.status(201).json(c);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const addSeverityConversion = async (req: AuthRequest, res: Response) => {
    const { versionId, indexMin, indexMax, percentile, severity } = req.body;
    try {
        const c = await ScoringModel.createSeverityConversion({
            version_id: versionId,
            index_min: indexMin,
            index_max: indexMax,
            percentile_rank: percentile,
            severity_label: severity
        });
        res.status(201).json(c);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const createAutismIndexMappings = async (req: AuthRequest, res: Response) => {
    const { mappings } = req.body;
    if (!Array.isArray(mappings) || mappings.length === 0) {
        return res.status(400).json({ message: 'Invalid mappings data' });
    }
    try {
        await ScoringModel.createAutismIndexMappings(mappings);
        res.json({ message: 'Mappings imported successfully' });
    } catch (e) {
        console.error('Import mappings error:', e);
        res.status(500).json({ error: (e as Error).message });
    }
};
// --- READ Operations for Admin UI ---

export const getVersions = async (req: AuthRequest, res: Response) => {
    try {
        const [rows] = await db.execute('SELECT * FROM scoring_versions ORDER BY created_at DESC');
        res.json(rows);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const getUsers = async (req: AuthRequest, res: Response) => {
    try {
        // Direct DB query or use model. Let's use direct for speed as UserModel might not have getAll.
        // Actually better to keep it clean, but for now direct query is fine for Admin.
        // We need to import db though. ScoringModel imports it.
        // Or better, add `getAllUsers` to UserModel. 
        // Let's do direct query here since we already have db access via ScoringModel exports or just import db.
        // Wait, ScoringModel exports db? Key check: `import { db } from '../config/db';` in model.
        // `adminController` imports `ScoringModel`, but not `db`.
        // Let's add db import to controller or add method to Model. 
        // Adding method to Model is cleaner. I will assume I can add it or just use a raw query if I import db.
        // Let's import db in this file.
        const [rows] = await db.execute('SELECT id, name, email, role, created_at FROM users ORDER BY id DESC');
        res.json(rows);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const getSubscales = async (req: AuthRequest, res: Response) => {
    try {
        const v = await ScoringModel.getSubscalesByType('VERBAL'); // Get all unique ones? Or just list all?
        // Actually we want all subscales. The model takes 'VERBAL' or 'NON_VERBAL'.
        // Let's get both and merge unique by ID if needed, or better, make a getALL.
        // For now, let's fetch both.
        const s1 = await ScoringModel.getSubscalesByType('VERBAL');
        const s2 = await ScoringModel.getSubscalesByType('NON_VERBAL');
        // Simple dedupe by id
        const map = new Map();
        [...s1, ...s2].forEach(s => map.set(s.id, s));
        res.json(Array.from(map.values()));
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const getQuestions = async (req: AuthRequest, res: Response) => {
    const { subscaleId } = req.query;
    if (!subscaleId) return res.status(400).json({ message: 'subscaleId required' });
    try {
        const q = await ScoringModel.getQuestionsBySubscales([Number(subscaleId)]);
        res.json(q);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const getScoringConversions = async (req: AuthRequest, res: Response) => {
    const { versionId } = req.query;
    if (!versionId) return res.status(400).json({ message: 'versionId required' });
    try {
        const c = await ScoringModel.getScoringConversions(Number(versionId));
        res.json(c);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const getSeverityConversions = async (req: AuthRequest, res: Response) => {
    const { versionId } = req.query;
    if (!versionId) return res.status(400).json({ message: 'versionId required' });
    try {
        const conversions = await ScoringModel.getSeverityConversions(Number(versionId));
        res.json(conversions);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const getAutismIndexMappings = async (req: AuthRequest, res: Response) => {
    const { versionId, childType } = req.query;
    if (!versionId) return res.status(400).json({ message: 'versionId required' });
    try {
        const mappings = await ScoringModel.getAutismIndexMappings(Number(versionId), childType as 'VERBAL' | 'NON_VERBAL');
        res.json(mappings);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const updateAutismIndexMapping = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const updates = req.body;
    try {
        const success = await ScoringModel.updateAutismIndexMapping(Number(id), updates);
        if (!success) return res.status(404).json({ message: 'Mapping not found' });
        res.json({ message: 'Updated' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const deleteAutismIndexMapping = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    try {
        const success = await ScoringModel.deleteAutismIndexMapping(Number(id));
        if (!success) return res.status(404).json({ message: 'Mapping not found' });
        res.json({ message: 'Deleted' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const deleteQuestion = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    try {
        await ScoringModel.deleteQuestion(Number(id));
        res.json({ message: 'Deleted' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const deleteScoringConversion = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    try {
        await ScoringModel.deleteScoringConversion(Number(id));
        res.json({ message: 'Deleted' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const deleteSeverityConversion = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    try {
        await ScoringModel.deleteSeverityConversion(Number(id));
        res.json({ message: 'Deleted' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

// --- Subscales CRUD ---
export const createSubscale = async (req: AuthRequest, res: Response) => {
    const { titleAr, titleEn, childType } = req.body;
    try {
        const s = await ScoringModel.createSubscale(titleAr, titleEn, childType);
        res.status(201).json(s);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const updateSubscale = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { titleAr, titleEn, childType, questions } = req.body;

    try {
        const updates: any = {};
        if (titleAr !== undefined) updates.title_ar = titleAr;
        if (titleEn !== undefined) updates.title_en = titleEn;
        if (childType !== undefined) updates.child_type = childType;
        if (questions !== undefined) updates.questions = questions;

        await ScoringModel.updateSubscale(Number(id), updates);
        res.json({ message: 'Updated' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const deleteSubscale = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    try {
        await ScoringModel.deleteSubscale(Number(id));
        res.json({ message: 'Deleted' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

// --- Update Operations ---
export const updateQuestion = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { textAr, sortOrder } = req.body;
    try {
        await ScoringModel.updateQuestion(Number(id), textAr, sortOrder);
        res.json({ message: 'Updated' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const updateScoringConversion = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { rawMin, rawMax, weightedScore } = req.body;
    try {
        const updates: any = {};
        if (rawMin !== undefined) updates.raw_min = rawMin;
        if (rawMax !== undefined) updates.raw_max = rawMax;
        if (weightedScore !== undefined) updates.weighted_score = weightedScore;

        await ScoringModel.updateScoringConversion(Number(id), updates);
        res.json({ message: 'Updated' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const updateSeverityConversion = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { indexMin, indexMax, percentile, severity } = req.body;
    try {
        const updates: any = {};
        if (indexMin !== undefined) updates.index_min = indexMin;
        if (indexMax !== undefined) updates.index_max = indexMax;
        if (percentile !== undefined) updates.percentile_rank = percentile;
        if (severity !== undefined) updates.severity_label = severity;

        await ScoringModel.updateSeverityConversion(Number(id), updates);
        res.json({ message: 'Updated' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

// --- Import Operations ---

export const importQuestions = async (req: AuthRequest, res: Response) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    try {
        const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        const data: string[][] = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: "" });

        if (data.length === 0) {
            return res.status(400).json({ message: 'Empty file' });
        }

        const headers = data[0];

        const subscaleMap: { [colIndex: number]: number } = {};

        for (let colIndex = 0; colIndex < headers.length; colIndex++) {
            const subscaleName = headers[colIndex]?.trim();
            if (!subscaleName) continue;

            const existing = (await db.execute('SELECT id FROM subscales WHERE title_ar = ?', [subscaleName]))[0] as any[];

            let subscaleId: number;

            if (existing.length > 0) {
                subscaleId = existing[0].id;
            } else {
                const newSub = await ScoringModel.createSubscale(subscaleName, subscaleName, 'VERBAL');
                subscaleId = newSub.id;
            }
            subscaleMap[colIndex] = subscaleId;
        }

        let addedCount = 0;
        for (let rowIndex = 1; rowIndex < data.length; rowIndex++) {
            const row = data[rowIndex];
            for (let colIndex = 0; colIndex < row.length; colIndex++) {
                const questionText = row[colIndex]?.trim();
                const subscaleId = subscaleMap[colIndex];

                if (questionText && subscaleId) {
                    await ScoringModel.createQuestion(subscaleId, questionText, rowIndex);
                    addedCount++;
                }
            }
        }

        res.json({ message: `Import successful. Added ${addedCount} questions.` });

    } catch (e) {
        console.error(e);
        res.status(500).json({ error: (e as Error).message });
    }
};

// --- Subscale Instructions CRUD ---

export const getInstructions = async (req: AuthRequest, res: Response) => {
    try {
        const instructions = await ScoringModel.getAllInstructions();
        res.json(instructions);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const getInstruction = async (req: AuthRequest, res: Response) => {
    const subscaleId = Number(req.params.subscaleId);
    try {
        const instruction = await ScoringModel.getInstructionBySubscale(subscaleId);
        if (!instruction) return res.status(404).json({ message: 'Instruction not found for this subscale' });
        const severityContent = await ScoringModel.getSeverityContent(instruction.id);
        res.json({ ...instruction, severity_content: severityContent });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const createInstruction = async (req: AuthRequest, res: Response) => {
    const { subscaleId, generalContent, severityContent } = req.body;
    if (!subscaleId) return res.status(400).json({ message: 'subscaleId required' });
    try {
        const existing = await ScoringModel.getInstructionBySubscale(subscaleId);
        if (existing) return res.status(409).json({ message: 'Instruction already exists for this subscale' });
        const instruction = await ScoringModel.createInstruction({
            subscale_id: subscaleId,
            general_content: generalContent || ''
        });
        if (severityContent && Array.isArray(severityContent)) {
            for (const item of severityContent) {
                if ((item.severity_label || item.severityLabel) && item.content !== undefined) {
                    await ScoringModel.upsertSeverityContent(instruction.id, item.severity_label || item.severityLabel, item.content);
                }
            }
        }
        res.status(201).json(instruction);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const updateInstruction = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { generalContent, severityContent } = req.body;
    try {
        if (generalContent !== undefined) {
            await ScoringModel.updateInstruction(Number(id), generalContent);
        }
        if (severityContent && Array.isArray(severityContent)) {
            for (const item of severityContent) {
                const label = item.severity_label || item.severityLabel;
                if (label && item.content !== undefined) {
                    await ScoringModel.upsertSeverityContent(Number(id), label, item.content);
                }
            }
        }
        res.json({ message: 'Updated' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const deleteInstruction = async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    try {
        const success = await ScoringModel.deleteInstruction(Number(id));
        if (!success) return res.status(404).json({ message: 'Instruction not found' });
        res.json({ message: 'Deleted' });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

export const getSeverityLabels = async (req: AuthRequest, res: Response) => {
    try {
        const labels = await ScoringModel.getAllSeverityLabels();
        res.json(labels);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};

// --- Overview (Admin Dashboard) ---

export const getOverview = async (req: AuthRequest, res: Response) => {
    try {
        const [parents] = await db.execute<RowDataPacket[]>(
            'SELECT id, name, email, role, created_at FROM users WHERE role = "PARENT" ORDER BY id DESC'
        );

        const parentIds = (parents as any[]).map((p: any) => p.id);
        if (parentIds.length === 0) {
            return res.json([]);
        }

        const parentPlaceholders = parentIds.map(() => '?').join(',');
        const [children] = await db.execute<RowDataPacket[]>(
            `SELECT * FROM children WHERE parent_id IN (${parentPlaceholders}) ORDER BY id DESC`,
            parentIds
        );

        const childIds = (children as any[]).map((c: any) => c.id);
        let assessments: any[] = [];
        let assessmentDetails: any[] = [];

        if (childIds.length > 0) {
            const childPlaceholders = childIds.map(() => '?').join(',');
            [assessments] = await db.execute<RowDataPacket[]>(
                `SELECT * FROM assessments WHERE child_id IN (${childPlaceholders}) ORDER BY date_taken DESC`,
                childIds
            );

            const assessmentIds = (assessments as any[]).map((a: any) => a.id);
            if (assessmentIds.length > 0) {
                const assessmentPlaceholders = assessmentIds.map(() => '?').join(',');
                [assessmentDetails] = await db.execute<RowDataPacket[]>(
                    `SELECT ad.*, s.title_ar as subscale_title_ar FROM assessment_details ad JOIN subscales s ON ad.subscale_id = s.id WHERE ad.assessment_id IN (${assessmentPlaceholders})`,
                    assessmentIds
                );
            }
        }

        const childMap = new Map<number, any[]>();
        (children as any[]).forEach((c: any) => {
            const list = childMap.get(c.parent_id) || [];
            list.push(c);
            childMap.set(c.parent_id, list);
        });

        const assessmentMap = new Map<number, any[]>();
        (assessments as any[]).forEach((a: any) => {
            const list = assessmentMap.get(a.child_id) || [];
            list.push(a);
            assessmentMap.set(a.child_id, list);
        });

        const detailMap = new Map<number, any[]>();
        (assessmentDetails as any[]).forEach((d: any) => {
            const list = detailMap.get(d.assessment_id) || [];
            list.push(d);
            detailMap.set(d.assessment_id, list);
        });

        const result = (parents as any[]).map((p: any) => ({
            ...p,
            children: (childMap.get(p.id) || []).map((c: any) => ({
                ...c,
                assessments: (assessmentMap.get(c.id) || []).map((a: any) => ({
                    ...a,
                    details: detailMap.get(a.id) || []
                }))
            }))
        }));

        res.json(result);
    } catch (e) {
        console.error('Overview error:', e);
        res.status(500).json({ error: (e as Error).message });
    }
};

export const getStats = async (req: AuthRequest, res: Response) => {
    try {
        const [[userCount]] = await db.execute<RowDataPacket[]>('SELECT COUNT(*) as count FROM users');
        const [[childCount]] = await db.execute<RowDataPacket[]>('SELECT COUNT(*) as count FROM children');
        const [[assessmentCount]] = await db.execute<RowDataPacket[]>('SELECT COUNT(*) as count FROM assessments');
        const [[activeVersionCount]] = await db.execute<RowDataPacket[]>('SELECT COUNT(*) as count FROM scoring_versions WHERE is_active = TRUE');

        res.json({
            users: userCount.count,
            children: childCount.count,
            assessments: assessmentCount.count,
            activeVersions: activeVersionCount.count
        });
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
};
