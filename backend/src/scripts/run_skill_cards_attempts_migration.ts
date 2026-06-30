import { db } from '../config/db';
import fs from 'fs';
import path from 'path';

const run = async () => {
    try {
        console.log('Running skill cards attempts migration part 2...');
        const sql = fs.readFileSync(path.join(__dirname, 'migration_skill_cards_attempts_part2.sql'), 'utf8');
        const statements = sql.split(';').map(statement => statement.trim()).filter(Boolean);
        for (const statement of statements) {
            console.log('Executing:', statement.split('\n')[0]);
            await db.execute(statement);
        }
        console.log('Skill cards attempts migration part 2 completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Skill cards attempts migration failed:', error);
        process.exit(1);
    }
};

run();
