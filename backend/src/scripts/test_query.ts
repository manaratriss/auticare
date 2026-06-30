import { db } from '../config/db';

const test = async () => {
    try {
        console.log('Testing children table query...');
        const [rows] = await db.execute('SELECT * FROM children');
        console.log('Query succeeded. Children count:', (rows as any).length);
        process.exit(0);
    } catch (error) {
        console.error('Query failed with error:', error);
        process.exit(1);
    }
};

test();
