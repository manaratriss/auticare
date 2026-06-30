import { db } from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

// ... (Existing Imports)
// I will append this function or rewrite the file. 
// Rewriting is safer to avoid context loss in `write_to_file`.

// --- Interfaces ---

export interface ScoringVersion {
    id: number;
    version_name: string;
    is_active: boolean;
    created_at?: Date;
}

export interface Subscale {
    id: number;
    title_ar: string;
    title_en: string;
    child_type: 'VERBAL' | 'NON_VERBAL' | 'BOTH';
}

export interface Question {
    id: number;
    subscale_id: number;
    text_ar: string;
    sort_order: number;
    subscale_title_ar?: string;
}

export interface ScoringConversion {
    id: number;
    version_id: number;
    subscale_id: number;
    raw_min: number;
    raw_max: number;
    weighted_score: number;
}

// [MODIFIED] Severity Conversion based on Autism Index Range
export interface SeverityConversion {
    id: number;
    version_id: number;
    index_min: number; // Was total_min
    index_max: number; // Was total_max
    percentile_rank: string;
    severity_label: string;
}

// [NEW] Autism Index Mapping
export interface AutismIndexMapping {
    id: number;
    version_id: number;
    child_type: 'VERBAL' | 'NON_VERBAL';
    total_weighted_score: number;
    autism_index: number;
}

export interface Assessment {
    id: number;
    child_id: number;
    version_id: number;
    date_taken: Date;
    total_raw_score: number;
    total_weighted_score: number;
    final_severity: string;
    percentile_rank: string;
    autism_index?: number;
}

export interface AssessmentDetail {
    id: number;
    assessment_id: number;
    subscale_id: number;
    raw_score: number;
    weighted_score: number;
    yes_count: number;
    total_questions: number;
    is_weak: boolean;
}

export interface SubscaleInstruction {
    id: number;
    subscale_id: number;
    general_content: string;
    created_at?: Date;
    updated_at?: Date;
}

export interface InstructionSeverityContent {
    id: number;
    instruction_id: number;
    severity_label: string;
    content: string;
    created_at?: Date;
    updated_at?: Date;
}

// --- Data Access Functions ---

export const getActiveVersion = async (): Promise<ScoringVersion | null> => {
    const [rows] = await db.execute<RowDataPacket[]>('SELECT * FROM scoring_versions WHERE is_active = TRUE ORDER BY created_at DESC LIMIT 1');
    if (rows.length === 0) return null;
    return rows[0] as ScoringVersion;
};

export const getQuestionsBySubscales = async (subscaleIds: number[]): Promise<Question[]> => {
    if (subscaleIds.length === 0) return [];
    const placeholders = subscaleIds.map(() => '?').join(',');

    const query = `
        SELECT q.*, s.title_ar as subscale_title_ar 
        FROM questions q 
        JOIN subscales s ON q.subscale_id = s.id 
        WHERE q.subscale_id IN (${placeholders}) 
        ORDER BY q.subscale_id ASC, q.sort_order ASC
    `;

    const [rows] = await db.execute<RowDataPacket[]>(query, subscaleIds);
    return rows as Question[];
};

export const getSubscalesByType = async (childType: 'VERBAL' | 'NON_VERBAL'): Promise<Subscale[]> => {
    const [rows] = await db.execute<RowDataPacket[]>('SELECT * FROM subscales WHERE child_type = ? OR child_type = "BOTH"', [childType]);
    return rows as Subscale[];
};

export const getScoringConversions = async (versionId: number): Promise<ScoringConversion[]> => {
    const [rows] = await db.execute<RowDataPacket[]>('SELECT * FROM scoring_conversions WHERE version_id = ?', [versionId]);
    return rows as ScoringConversion[];
};

// [MODIFIED] Get Severity Ranges (Index -> Severity)
export const getSeverityConversions = async (versionId: number): Promise<SeverityConversion[]> => {
    const [rows] = await db.execute<RowDataPacket[]>('SELECT * FROM severity_conversions WHERE version_id = ? ORDER BY index_min ASC', [versionId]);
    return rows as SeverityConversion[];
};

// [NEW] Get Autism Index Mappings
export const getAutismIndexMappings = async (versionId: number, childType?: 'VERBAL' | 'NON_VERBAL'): Promise<AutismIndexMapping[]> => {
    let query = 'SELECT * FROM autism_index_mapping WHERE version_id = ?';
    const params: any[] = [versionId];
    if (childType) {
        query += ' AND child_type = ?';
        params.push(childType);
    }
    const [rows] = await db.execute<RowDataPacket[]>(query, params);
    return rows as AutismIndexMapping[];
};

// [NEW] Get Specific Autism Index
export const getAutismIndex = async (versionId: number, childType: 'VERBAL' | 'NON_VERBAL', totalWeightedScore: number): Promise<number | null> => {
    const [rows] = await db.execute<RowDataPacket[]>(
        'SELECT autism_index FROM autism_index_mapping WHERE version_id = ? AND child_type = ? AND total_weighted_score = ?',
        [versionId, childType, totalWeightedScore]
    );
    if (rows.length === 0) return null;
    return Number(rows[0].autism_index);
};

export const saveAssessment = async (assessment: Omit<Assessment, 'id' | 'date_taken'>): Promise<number> => {
    const [result] = await db.execute<ResultSetHeader>(
        'INSERT INTO assessments (child_id, version_id, total_raw_score, total_weighted_score, final_severity, percentile_rank) VALUES (?, ?, ?, ?, ?, ?)',
        [assessment.child_id, assessment.version_id, assessment.total_raw_score, assessment.total_weighted_score, assessment.final_severity, assessment.percentile_rank]
    );
    return result.insertId;
};

export const saveAssessmentDetails = async (details: Omit<AssessmentDetail, 'id'>[]): Promise<void> => {
    if (details.length === 0) return;

    const values = details.map(d => [d.assessment_id, d.subscale_id, d.raw_score, d.weighted_score, d.yes_count, d.total_questions, d.is_weak]);
    await db.query('INSERT INTO assessment_details (assessment_id, subscale_id, raw_score, weighted_score, yes_count, total_questions, is_weak) VALUES ?', [values]);
};

// --- Admin Write Functions ---

export const createVersion = async (name: string): Promise<ScoringVersion> => {
    const [result] = await db.execute<ResultSetHeader>('INSERT INTO scoring_versions (version_name, is_active) VALUES (?, FALSE)', [name]);
    return { id: result.insertId, version_name: name, is_active: false };
};

export const activateVersion = async (id: number): Promise<void> => {
    await db.execute('UPDATE scoring_versions SET is_active = FALSE');
    await db.execute('UPDATE scoring_versions SET is_active = TRUE WHERE id = ?', [id]);
};

export const createQuestion = async (subscaleId: number, textAr: string, order: number): Promise<Question> => {
    const [result] = await db.execute<ResultSetHeader>(
        'INSERT INTO questions (subscale_id, text_ar, sort_order) VALUES (?, ?, ?)',
        [subscaleId, textAr, order]
    );
    return { id: result.insertId, subscale_id: subscaleId, text_ar: textAr, sort_order: order };
};

export const createScoringConversion = async (conv: Omit<ScoringConversion, 'id'>): Promise<ScoringConversion> => {
    const [result] = await db.execute<ResultSetHeader>(
        'INSERT INTO scoring_conversions (version_id, subscale_id, raw_min, raw_max, weighted_score) VALUES (?, ?, ?, ?, ?)',
        [conv.version_id, conv.subscale_id, conv.raw_min, conv.raw_max, conv.weighted_score]
    );
    return { id: result.insertId, ...conv };
};

// [MODIFIED] Create Severity Range
export const createSeverityConversion = async (conv: Omit<SeverityConversion, 'id'>): Promise<SeverityConversion> => {
    const [result] = await db.execute<ResultSetHeader>(
        'INSERT INTO severity_conversions (version_id, index_min, index_max, percentile_rank, severity_label) VALUES (?, ?, ?, ?, ?)',
        [conv.version_id, conv.index_min, conv.index_max, conv.percentile_rank, conv.severity_label]
    );
    return { id: result.insertId, ...conv };
};

// [NEW] Bulk Create Autism Index Mappings
export const createAutismIndexMappings = async (mappings: Omit<AutismIndexMapping, 'id'>[]): Promise<void> => {
    if (mappings.length === 0) return;
    const values = mappings.map(m => [m.version_id, m.child_type, m.total_weighted_score, m.autism_index]);

    // Use INSERT IGNORE or ON DUPLICATE KEY UPDATE to handle re-uploads
    await db.query(
        'INSERT INTO autism_index_mapping (version_id, child_type, total_weighted_score, autism_index) VALUES ? ON DUPLICATE KEY UPDATE autism_index = VALUES(autism_index)',
        [values]
    );
};

export const deleteQuestion = async (id: number): Promise<boolean> => {
    const [result] = await db.execute<ResultSetHeader>('DELETE FROM questions WHERE id = ?', [id]);
    return result.affectedRows > 0;
};

export const deleteScoringConversion = async (id: number): Promise<boolean> => {
    const [result] = await db.execute<ResultSetHeader>('DELETE FROM scoring_conversions WHERE id = ?', [id]);
    return result.affectedRows > 0;
};

export const deleteSeverityConversion = async (id: number): Promise<boolean> => {
    const [result] = await db.execute<ResultSetHeader>('DELETE FROM severity_conversions WHERE id = ?', [id]);
    return result.affectedRows > 0;
};

export const deleteAutismIndexMapping = async (id: number): Promise<boolean> => {
    const [result] = await db.execute<ResultSetHeader>('DELETE FROM autism_index_mapping WHERE id = ?', [id]);
    return result.affectedRows > 0;
};

// --- Subscale CRUD ---

export const createSubscale = async (titleAr: string, titleEn: string, childType: 'VERBAL' | 'NON_VERBAL' | 'BOTH'): Promise<Subscale> => {
    const [result] = await db.execute<ResultSetHeader>(
        'INSERT INTO subscales (title_ar, title_en, child_type) VALUES (?, ?, ?)',
        [titleAr, titleEn, childType]
    );
    return { id: result.insertId, title_ar: titleAr, title_en: titleEn, child_type: childType };
};

export const updateSubscale = async (id: number, updates: Partial<Subscale> & { questions?: any[] }): Promise<boolean> => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const allowed: (keyof Subscale)[] = ['title_ar', 'title_en', 'child_type'];
        const filteredUpdates: Partial<Subscale> = {};

        for (const key of allowed) {
            if (updates[key] !== undefined) {
                // @ts-ignore
                filteredUpdates[key] = updates[key];
            }
        }

        const keys = Object.keys(filteredUpdates);
        if (keys.length > 0) {
            const setClause = keys.map(key => `${key} = ?`).join(', ');
            const values = [...Object.values(filteredUpdates), id];
            await connection.execute(`UPDATE subscales SET ${setClause} WHERE id = ?`, values);
        }

        // Update Questions if provided
        if (updates.questions && Array.isArray(updates.questions)) {
            for (const q of updates.questions) {
                if (q.id) {
                    // Update existing
                    await connection.execute(
                        'UPDATE questions SET text_ar = ?, sort_order = ? WHERE id = ? AND subscale_id = ?',
                        [q.text_ar, q.sort_order || 0, q.id, id]
                    );
                } else if (q.text_ar) {
                    // Create new
                    await connection.execute(
                        'INSERT INTO questions (subscale_id, text_ar, sort_order) VALUES (?, ?, ?)',
                        [id, q.text_ar, q.sort_order || 0]
                    );
                }
            }
        }

        await connection.commit();
        return true;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

export const deleteSubscale = async (id: number): Promise<boolean> => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // Delete related questions first
        await connection.execute('DELETE FROM questions WHERE subscale_id = ?', [id]);

        // Delete related scoring conversions
        await connection.execute('DELETE FROM scoring_conversions WHERE subscale_id = ?', [id]);

        // Delete related assessment details (if any exist) to avoid FK constraint for historical data
        await connection.execute('DELETE FROM assessment_details WHERE subscale_id = ?', [id]);

        // Finally delete the subscale
        const [result] = await connection.execute<ResultSetHeader>('DELETE FROM subscales WHERE id = ?', [id]);

        await connection.commit();
        return result.affectedRows > 0;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

// --- Update Operations ---

export const updateQuestion = async (id: number, textAr: string, sortOrder: number): Promise<boolean> => {
    const [result] = await db.execute<ResultSetHeader>(
        'UPDATE questions SET text_ar = ?, sort_order = ? WHERE id = ?',
        [textAr, sortOrder, id]
    );
    return result.affectedRows > 0;
};

export const updateScoringConversion = async (id: number, updates: Partial<ScoringConversion>): Promise<boolean> => {
    const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
    if (!setClause) return false;
    const values = [...Object.values(updates), id];
    const [result] = await db.execute<ResultSetHeader>(`UPDATE scoring_conversions SET ${setClause} WHERE id = ?`, values);
    return result.affectedRows > 0;
};

export const updateSeverityConversion = async (id: number, updates: Partial<SeverityConversion>): Promise<boolean> => {
    const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
    if (!setClause) return false;
    const values = [...Object.values(updates), id];
    const [result] = await db.execute<ResultSetHeader>(`UPDATE severity_conversions SET ${setClause} WHERE id = ?`, values);
    return result.affectedRows > 0;
};

export const updateAutismIndexMapping = async (id: number, updates: Partial<AutismIndexMapping>): Promise<boolean> => {
    const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
    if (!setClause) return false;
    const values = [...Object.values(updates), id];
    const [result] = await db.execute<ResultSetHeader>(`UPDATE autism_index_mapping SET ${setClause} WHERE id = ?`, values);
    return result.affectedRows > 0;
};

// --- Subscale Instructions CRUD ---

export const getAllInstructions = async (): Promise<any[]> => {
    const [rows] = await db.execute<RowDataPacket[]>(
        `SELECT si.*, s.title_ar, s.child_type FROM subscale_instructions si JOIN subscales s ON si.subscale_id = s.id ORDER BY s.id ASC`
    );
    return rows;
};

export const getInstructionBySubscale = async (subscaleId: number): Promise<SubscaleInstruction | null> => {
    const [rows] = await db.execute<RowDataPacket[]>(
        'SELECT * FROM subscale_instructions WHERE subscale_id = ?', [subscaleId]
    );
    if (rows.length === 0) return null;
    return rows[0] as SubscaleInstruction;
};

export const getInstructionById = async (id: number): Promise<SubscaleInstruction | null> => {
    const [rows] = await db.execute<RowDataPacket[]>(
        'SELECT * FROM subscale_instructions WHERE id = ?', [id]
    );
    if (rows.length === 0) return null;
    return rows[0] as SubscaleInstruction;
};

export const createInstruction = async (data: { subscale_id: number; general_content?: string }): Promise<SubscaleInstruction> => {
    const [result] = await db.execute<ResultSetHeader>(
        'INSERT INTO subscale_instructions (subscale_id, general_content) VALUES (?, ?)',
        [data.subscale_id, data.general_content || '']
    );
    return { id: result.insertId, subscale_id: data.subscale_id, general_content: data.general_content || '' } as SubscaleInstruction;
};

export const updateInstruction = async (id: number, generalContent: string): Promise<boolean> => {
    const [result] = await db.execute<ResultSetHeader>(
        'UPDATE subscale_instructions SET general_content = ? WHERE id = ?',
        [generalContent, id]
    );
    return result.affectedRows > 0;
};

export const deleteInstruction = async (id: number): Promise<boolean> => {
    const [result] = await db.execute<ResultSetHeader>('DELETE FROM subscale_instructions WHERE id = ?', [id]);
    return result.affectedRows > 0;
};

export const getSeverityContent = async (instructionId: number): Promise<InstructionSeverityContent[]> => {
    const [rows] = await db.execute<RowDataPacket[]>(
        'SELECT * FROM instruction_severity_content WHERE instruction_id = ? ORDER BY severity_label',
        [instructionId]
    );
    return rows as InstructionSeverityContent[];
};

export const getSeverityContentByLabel = async (instructionId: number, severityLabel: string): Promise<InstructionSeverityContent | null> => {
    const [rows] = await db.execute<RowDataPacket[]>(
        'SELECT * FROM instruction_severity_content WHERE instruction_id = ? AND severity_label = ?',
        [instructionId, severityLabel]
    );
    if (rows.length === 0) return null;
    return rows[0] as InstructionSeverityContent;
};

export const upsertSeverityContent = async (instructionId: number, severityLabel: string, content: string): Promise<void> => {
    await db.execute(
        'INSERT INTO instruction_severity_content (instruction_id, severity_label, content) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE content = VALUES(content)',
        [instructionId, severityLabel, content]
    );
};

export const deleteSeverityContent = async (id: number): Promise<boolean> => {
    const [result] = await db.execute<ResultSetHeader>('DELETE FROM instruction_severity_content WHERE id = ?', [id]);
    return result.affectedRows > 0;
};

export const getAllSeverityLabels = async (): Promise<string[]> => {
    const [rows] = await db.execute<RowDataPacket[]>(
        'SELECT DISTINCT severity_label FROM severity_conversions ORDER BY severity_label'
    );
    return rows.map((r: any) => r.severity_label);
};

export const getAssessmentDetails = async (assessmentId: number): Promise<AssessmentDetail[]> => {
    const [rows] = await db.execute<RowDataPacket[]>(
        `SELECT ad.*, s.title_ar as subscale_title_ar FROM assessment_details ad JOIN subscales s ON ad.subscale_id = s.id WHERE ad.assessment_id = ?`,
        [assessmentId]
    );
    return rows as AssessmentDetail[];
};

export const getAllSubscales = async (): Promise<Subscale[]> => {
    const [rows] = await db.execute<RowDataPacket[]>('SELECT * FROM subscales ORDER BY id ASC');
    return rows as Subscale[];
};
