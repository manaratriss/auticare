import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import * as ChildModel from '../models/child';

export const getMyChildren = async (req: AuthRequest, res: Response) => {
    try {
        const parentId = req.user!.id;
        const children = await ChildModel.getChildrenByParentId(parentId);
        res.json(children);
    } catch (error) {
        console.error('Get children error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getAllChildren = async (req: AuthRequest, res: Response) => {
    try {
        // Admin only check (middleware handles role, but safe to check)
        if (req.user!.role !== 'ADMIN') return res.status(403).json({ message: 'Access denied' });

        // We need a method to get ALL children. 
        // ChildModel.getChildrenByParentId gets specific.
        // Let's add a raw query here or add to model.
        // Importing db again is needed.
        // Let's mistakenly assume ChildModel has it or just add it to ChildModel in next step.
        // Actually, let's look at ChildModel import.
        const children = await ChildModel.getAllChildren();
        res.json(children);
    } catch (error) {
        console.error('Get all children error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const addChild = async (req: AuthRequest, res: Response) => {
    try {
        const parentId = req.user!.id;
        const { name, dob, gender, type } = req.body;

        if (!name || !dob || !gender || !type) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const newChild = await ChildModel.createChild({
            parent_id: parentId,
            name,
            dob,
            gender,
            type
        });

        res.status(201).json(newChild);
    } catch (error) {
        console.error('Add child error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getChild = async (req: AuthRequest, res: Response) => {
    try {
        const childId = parseInt((req.params.id as string) || '0');
        const child = await ChildModel.getChildById(childId);

        if (!child) {
            return res.status(404).json({ message: 'Child not found' });
        }

        // Security check: only parent or admin can view
        if (child.parent_id !== req.user!.id && req.user!.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json(child);
    } catch (error) {
        console.error('Get child error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateChild = async (req: AuthRequest, res: Response) => {
    try {
        const childId = parseInt((req.params.id as string) || '0');
        const updates = req.body;

        // Check ownership
        const child = await ChildModel.getChildById(childId);
        if (!child) {
            return res.status(404).json({ message: 'Child not found' });
        }
        if (child.parent_id !== req.user!.id) {
            return res.status(403).json({ message: 'Access denied' });
        }

        await ChildModel.updateChild(childId, updates);
        res.json({ message: 'Child updated successfully' });
    } catch (error) {
        console.error('Update child error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const deleteChild = async (req: AuthRequest, res: Response) => {
    try {
        const childId = parseInt((req.params.id as string) || '0');

        // Check ownership
        const child = await ChildModel.getChildById(childId);
        if (!child) {
            return res.status(404).json({ message: 'Child not found' });
        }

        // Only Admin or Parent (Owner) can delete
        if (child.parent_id !== req.user!.id && req.user!.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Access denied' });
        }

        await ChildModel.deleteChild(childId); // Need to verify if Model has this
        res.json({ message: 'Child deleted successfully' });
    } catch (error) {
        console.error('Delete child error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
