import { db } from '../config/db';

const runMigration = async () => {
    try {
        console.log('Starting migration...');

        // 0. Ensure scoring_versions exists (it should from schema.sql)
        // This check helps diagnose if the user skipped schema initialization
        try {
            await db.execute('SELECT 1 FROM scoring_versions LIMIT 1');
        } catch (e) {
            console.error('❌ Error: table "scoring_versions" not found. Please run schema.sql first.');
            process.exit(1);
        }

        // 1. Create Autism Index Mapping Table
        // Added explicit ENGINE=InnoDB and ensured types match
        await db.execute(`
            CREATE TABLE IF NOT EXISTS autism_index_mapping (
                id INT NOT NULL AUTO_INCREMENT,
                version_id INT NOT NULL,
                child_type ENUM('VERBAL', 'NON_VERBAL') NOT NULL,
                total_weighted_score INT NOT NULL,
                autism_index DECIMAL(5, 2) NOT NULL,
                PRIMARY KEY (id),
                CONSTRAINT fk_mapping_version FOREIGN KEY (version_id) REFERENCES scoring_versions(id) ON DELETE CASCADE,
                UNIQUE KEY unique_mapping (version_id, child_type, total_weighted_score)
            ) ENGINE=InnoDB;
        `);
        console.log('✅ Created or verified autism_index_mapping table.');

        // 2. Modify Severity Conversions Table
        // We drop and recreate it to match the new Autism Index logic
        await db.execute('DROP TABLE IF EXISTS severity_conversions;');
        await db.execute(`
            CREATE TABLE severity_conversions (
                id INT NOT NULL AUTO_INCREMENT,
                version_id INT NOT NULL,
                index_min DECIMAL(5, 2) NOT NULL,
                index_max DECIMAL(5, 2) NOT NULL,
                severity_label VARCHAR(50) NOT NULL,
                percentile_rank VARCHAR(50) NOT NULL,
                PRIMARY KEY (id),
                CONSTRAINT fk_severity_version FOREIGN KEY (version_id) REFERENCES scoring_versions(id) ON DELETE CASCADE
            ) ENGINE=InnoDB;
        `);
        console.log('✅ Recreated severity_conversions table.');

        console.log('🚀 Migration completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        // Log more details if available
        if (error instanceof Error) {
            console.error('Detail:', error.message);
        }
        process.exit(1);
    }
};

runMigration();
