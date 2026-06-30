import { db } from '../config/db';
import * as fs from 'fs';
import * as path from 'path';

const runMigration = async () => {
    try {
        console.log('Starting Games migration...');

        const sqlPath = path.join(__dirname, 'migration_games.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        // Split SQL by semicolon and filter out empty statements
        const statements = sql
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        for (const statement of statements) {
            await db.execute(statement);
        }

        console.log('✅ Games migration completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Games migration failed:', error);
        if (error instanceof Error) {
            console.error('Detail:', error.message);
        }
        process.exit(1);
    }
};

runMigration();
