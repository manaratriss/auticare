import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import * as ScoringService from '../services/scoringService';
import * as ChildModel from '../models/child';
import * as ScoringModel from '../models/scoring';
import { db } from '../config/db';
import { RowDataPacket } from 'mysql2';

export const submitAssessment = async (req: AuthRequest, res: Response) => {
    try {
        const { childId, answers } = req.body;

        if (!childId || !answers || !Array.isArray(answers)) {
            return res.status(400).json({ message: 'Invalid input. childId and answers array required.' });
        }

        const child = await ChildModel.getChildById(childId);
        if (!child) return res.status(404).json({ message: 'Child not found' });
        if (child.parent_id !== req.user!.id && req.user!.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Access denied' });
        }

        const result = await ScoringService.processAssessment(childId, answers);
        res.status(201).json(result);
    } catch (error) {
        console.error('Assessment error:', error);
        res.status(500).json({ message: (error as Error).message });
    }
};

export const getAssessmentHistory = async (req: AuthRequest, res: Response) => {
    try {
        const childId = parseInt((req.params.childId as string) || '0');

        const child = await ChildModel.getChildById(childId);
        if (!child) return res.status(404).json({ message: 'Child not found' });
        if (child.parent_id !== req.user!.id && req.user!.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Access denied' });
        }

        const [rows] = await db.execute<RowDataPacket[]>(
            'SELECT * FROM assessments WHERE child_id = ? ORDER BY date_taken DESC',
            [childId]
        );
        res.json(rows);
    } catch (error) {
        console.error('History error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getQuestionsForChild = async (req: AuthRequest, res: Response) => {
    try {
        const childId = parseInt((req.params.childId as string) || '0');

        const child = await ChildModel.getChildById(childId);
        if (!child) return res.status(404).json({ message: 'Child not found' });
        if (child.parent_id !== req.user!.id && req.user!.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Access denied' });
        }

        const subscales = await ScoringModel.getSubscalesByType(child.type);
        const subscaleIds = subscales.map(s => s.id);
        const questions = await ScoringModel.getQuestionsBySubscales(subscaleIds);

        res.json(questions);
    } catch (error) {
        console.error('Get questions error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getInstructionsForChild = async (req: AuthRequest, res: Response) => {
    try {
        const childId = parseInt((req.params.childId as string) || '0');

        const child = await ChildModel.getChildById(childId);
        if (!child) return res.status(404).json({ message: 'Child not found' });
        if (child.parent_id !== req.user!.id && req.user!.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Access denied' });
        }

        const [assessmentRows] = await db.execute<RowDataPacket[]>(
            'SELECT * FROM assessments WHERE child_id = ? ORDER BY date_taken DESC LIMIT 1',
            [childId]
        );

        if (assessmentRows.length === 0) {
            return res.status(404).json({ message: 'No assessment found for this child' });
        }

        const assessment = assessmentRows[0] as any;

        const details = await ScoringModel.getAssessmentDetails(assessment.id);
        const weakDetails = details.filter((d: any) => d.is_weak);

        if (weakDetails.length === 0) {
            return res.json({ severity: assessment.final_severity, instructions: [] });
        }

        const severityLabel = assessment.final_severity as string;

        const instructions = [];
        for (const detail of weakDetails) {
            const instruction = await ScoringModel.getInstructionBySubscale(detail.subscale_id);
            const severityContent = instruction
                ? await ScoringModel.getSeverityContentByLabel(instruction.id, severityLabel)
                : null;

            instructions.push({
                subscale_id: detail.subscale_id,
                subscale_title: (detail as any).subscale_title_ar,
                general_content: instruction?.general_content || '',
                severity_content: severityContent?.content || '',
                severity_label: severityLabel,
                yes_count: detail.yes_count,
                total_questions: detail.total_questions,
                has_instruction: !!(instruction && (instruction.general_content?.trim() || severityContent?.content?.trim()))
            });
        }

        res.json({ severity: assessment.final_severity, instructions });
    } catch (error) {
        console.error('Get instructions error:', error);
        res.status(500).json({ message: (error as Error).message });
    }
};
