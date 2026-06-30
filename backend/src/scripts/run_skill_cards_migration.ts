import { db } from '../config/db';
import fs from 'fs';
import path from 'path';

const run = async () => {
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'migration_skill_cards.sql'), 'utf8');
        const statements = sql.split(';').map(statement => statement.trim()).filter(Boolean);
        for (const statement of statements) {
            await db.execute(statement);
        }
        console.log('Skill cards migration completed.');
        process.exit(0);
    } catch (error) {
        console.error('Skill cards migration failed:', error);
        process.exit(1);
    }
};

run();
