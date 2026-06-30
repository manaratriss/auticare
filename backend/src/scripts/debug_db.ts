import { db } from '../config/db';

const debugDb = async () => {
    try {
        console.log('Checking database tables...');
        const [tables] = await db.execute('SHOW TABLES');
        console.log('Tables in database:', tables);

        const [versionsSchema] = await db.execute('SHOW CREATE TABLE scoring_versions');
        console.log('scoring_versions schema:', versionsSchema);

    } catch (error) {
        console.error('Debug failed:', error);
    } finally {
        process.exit(0);
    }
};

debugDb();
