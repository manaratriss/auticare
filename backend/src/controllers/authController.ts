
// import { transporter } from '../config/mailer';
// import { Request, Response } from 'express';
// import { AuthRequest } from '../middlewares/auth';
// import * as UserModel from '../models/user';
// import * as AuthUtils from '../utils/auth';

// export const register = async (req: AuthRequest, res: Response) => {
//     try {
//         const { name, email, password, role } = req.body;
//         if (!name || !email || !password || !role) {
//             return res.status(400).json({ message: 'Missing required fields' });
//         }
//         const existingUser = await UserModel.findUserByEmail(email);
//         if (existingUser) {
//             return res.status(409).json({ message: 'Email already exists' });
//         }
//         const passwordHash = await AuthUtils.hashPassword(password);
//         const newUser = await UserModel.createUser({ name, email, password_hash: passwordHash, role: role as any });
//         const token = AuthUtils.generateToken({ id: newUser.id, email: newUser.email, role: newUser.role });
//         res.status(201).json({
//             message: 'User registered successfully',
//             token,
//             user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
//         });
//     } catch (error) {
//         console.error('Register error:', error);
//         res.status(500).json({ message: 'Internal server error' });
//     }
// };

// export const login = async (req: AuthRequest, res: Response) => {
//     try {
//         const { email, password } = req.body;
//         const user = await UserModel.findUserByEmail(email);
//         if (!user || !(await AuthUtils.comparePassword(password, user.password_hash))) {
//             return res.status(401).json({ message: 'Invalid credentials' });
//         }
//         const token = AuthUtils.generateToken({ id: user.id, email: user.email, role: user.role });
//         res.json({
//             message: 'Login successful',
//             token,
//             user: { id: user.id, name: user.name, email: user.email, role: user.role }
//         });
//     } catch (error) {
//         console.error('Login error:', error);
//         res.status(500).json({ message: 'Internal server error' });
//     }
// };

// export const getMe = (req: AuthRequest, res: Response) => {
//     res.json({ user: req.user });
// };

// export const forgotPassword = async (req: Request, res: Response) => {
//     try {
//         const { email } = req.body;
//         const user = await UserModel.findUserByEmail(email);
//         if (!user) {
//             return res.status(404).json({ message: 'User not found' });
//         }
//         const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
//         const expires = new Date(Date.now() + 3600000);
//         await UserModel.updateResetCode(user.id, resetCode, expires);
//         await transporter.sendMail({
//             from: '"AutiCare Support" <ahlamsayed013@gmail.com>',
//             to: user.email,
//             subject: 'استعادة كلمة المرور',
//             html: `
//                 <div style="font-family: Arial; text-align: center; padding: 20px;">
//                     <h2>استعادة كلمة المرور</h2>
//                     <p>استخدم الكود التالي لاستعادة كلمة المرور:</p>
//                     <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #7B2D8B; padding: 20px;">
//                         ${resetCode}
//                     </div>
//                     <p>الكود صالح لمدة ساعة واحدة فقط</p>
//                 </div>
//             `
//         });
//         res.json({ message: 'تم إرسال الكود إلى بريدك الإلكتروني' });
//     } catch (error) {
//         console.error('Forgot password error:', error);
//         res.status(500).json({ message: 'Internal server error' });
//     }
// };

// export const resetPassword = async (req: Request, res: Response) => {
//     try {
//         const { code, newPassword } = req.body;
//         const user = await UserModel.findUserByResetCode(code);
//         if (!user) {
//             return res.status(400).json({ message: 'الكود غير صالح أو منتهي الصلاحية' });
//         }
//         const passwordHash = await AuthUtils.hashPassword(newPassword);
//         await UserModel.updatePassword(user.id, passwordHash);
//         await UserModel.updateResetCode(user.id, null, null);
//         return res.json({ message: 'تم تغيير كلمة المرور بنجاح' });
//     } catch (error) {
//         console.error('Reset password error:', error);
//         return res.status(500).json({ message: 'Internal server error' });
//     }
// };


import { transporter } from '../config/mailer';
import { Request, Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import * as UserModel from '../models/user';
import * as AuthUtils from '../utils/auth';
import { OAuth2Client } from 'google-auth-library';

const googleClient = new OAuth2Client();

export const register = async (req: AuthRequest, res: Response) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password || !role) {
            return res.status(400).json({ message: 'Missing required fields' });
        }
        const existingUser = await UserModel.findUserByEmail(email);
        if (existingUser) {
            return res.status(409).json({ message: 'Email already exists' });
        }
        const passwordHash = await AuthUtils.hashPassword(password);
        const newUser = await UserModel.createUser({ name, email, password_hash: passwordHash, role: role as any });
        const token = AuthUtils.generateToken({ id: newUser.id, email: newUser.email, role: newUser.role });
        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const login = async (req: AuthRequest, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await UserModel.findUserByEmail(email);
        if (!user || !(await AuthUtils.comparePassword(password, user.password_hash))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const token = AuthUtils.generateToken({ id: user.id, email: user.email, role: user.role });
        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getMe = (req: AuthRequest, res: Response) => {
    res.json({ user: req.user });
};

export const forgotPassword = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;
        const user = await UserModel.findUserByEmail(email);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = new Date(Date.now() + 3600000);
        await UserModel.updateResetCode(user.id, resetCode, expires);
        await transporter.sendMail({
            from: '"AutiCare Support" <ahlamsayed013@gmail.com>',
            to: user.email,
            subject: 'استعادة كلمة المرور',
            html: `
                <div style="font-family: Arial; text-align: center; padding: 20px;">
                    <h2>استعادة كلمة المرور</h2>
                    <p>استخدم الكود التالي لاستعادة كلمة المرور:</p>
                    <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #7B2D8B; padding: 20px;">
                        ${resetCode}
                    </div>
                    <p>الكود صالح لمدة ساعة واحدة فقط</p>
                </div>
            `
        });
        res.json({ message: 'تم إرسال الكود إلى بريدك الإلكتروني' });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const resetPassword = async (req: Request, res: Response) => {
    try {
        const { code, newPassword } = req.body;
        const user = await UserModel.findUserByResetCode(code);
        if (!user) {
            return res.status(400).json({ message: 'الكود غير صالح أو منتهي الصلاحية' });
        }
        const passwordHash = await AuthUtils.hashPassword(newPassword);
        await UserModel.updatePassword(user.id, passwordHash);
        await UserModel.updateResetCode(user.id, null, null);
        return res.json({ message: 'تم تغيير كلمة المرور بنجاح' });
    } catch (error) {
        console.error('Reset password error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

export const googleLogin = async (req: Request, res: Response) => {
    try {
        const { idToken } = req.body;
        if (!idToken) {
            return res.status(400).json({ message: 'ID token is required' });
        }

        const ticket = await googleClient.verifyIdToken({ idToken });
        const payload = ticket.getPayload();

        if (!payload || !payload.email) {
            return res.status(401).json({ message: 'Invalid Google token' });
        }

        let user = await UserModel.findUserByEmail(payload.email);

        if (!user) {
            const randomPassword = Math.random().toString(36).slice(-8);
            const passwordHash = await AuthUtils.hashPassword(randomPassword);
            user = await UserModel.createUser({
                name: payload.name || payload.email,
                email: payload.email,
                password_hash: passwordHash,
                role: 'PARENT',
            });
        }

        const token = AuthUtils.generateToken({ id: user.id, email: user.email, role: user.role });
        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error('Google login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};