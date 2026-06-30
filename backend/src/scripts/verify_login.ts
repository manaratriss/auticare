import { db } from '../config/db';
import * as AuthUtils from '../utils/auth';
import * as UserModel from '../models/user';

async function verify() {
    try {
        const users = [
            { email: 'admin@auticare.com', password: 'password123', role: 'ADMIN' },
            { email: 'parent@auticare.com', password: 'password123', role: 'PARENT' }
        ];

        for (const u of users) {
            console.log(`\n🔍 Verifying ${u.role}: ${u.email}...`);
            let user = await UserModel.findUserByEmail(u.email);

            if (!user) {
                console.error(`❌ User ${u.email} NOT found! Creating it...`);
                const hash = await AuthUtils.hashPassword(u.password);
                // Need to handle manual insert here if possible, or just fail
                // For now, let's just log. To fix, re-run seed.
                continue;
            }
            console.log(`✅ User found (ID: ${user.id})`);

            const isMatch = await AuthUtils.comparePassword(u.password, user.password_hash);
            console.log(`🔐 Password match: ${isMatch}`);

            if (!isMatch) {
                console.log(`⚠️ Password mismatch for ${u.email}. Updating...`);
                const newHash = await AuthUtils.hashPassword(u.password);
                await db.execute('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, user.id]);
                console.log(`✅ Password updated.`);
            }
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
}

verify();
