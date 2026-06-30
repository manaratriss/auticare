import { db } from '../config/db';

const checkSchema = async () => {
    try {
        const [rows] = await db.execute('DESCRIBE children');
        console.log("Children Table Schema:", rows);
    } catch (e) {
        console.error("Error describing table:", e);
    } finally {
        process.exit(0);
    }
};

checkSchema();
