import { db } from '../config/db';
import fs from 'fs';
import path from 'path';

const initDb = async () => {
    try {
        console.log('🚀 Starting Database Initialization...');

        const schemaPath = path.join(__dirname, '../models/schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        // Split by semicolon but be careful with triggers or procedures (not used here)
        const statements = schema
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        for (const statement of statements) {
            try {
                // Skip USE and CREATE DATABASE if they fail (some users might not have permissions)
                if (statement.toUpperCase().startsWith('CREATE DATABASE') || statement.toUpperCase().startsWith('USE')) {
                    try {
                        await db.execute(statement);
                    } catch (e) {
                        console.warn(`⚠️ Warning: Could not execute "${statement.substring(0, 30)}...". Continuing.`);
                    }
                    continue;
                }
                
                await db.execute(statement);
            } catch (error: any) {
                console.error(`❌ Error executing statement: ${statement.substring(0, 50)}...`);
                console.error(`Detail: ${error.message}`);
            }
        }

        console.log('✅ Database Initialization Completed!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Database Initialization Failed:', error);
        process.exit(1);
    }
};

initDb();
