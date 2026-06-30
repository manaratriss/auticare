-- 1. Create Autism Index Mapping Table
CREATE TABLE IF NOT EXISTS autism_index_mapping (
    id INT AUTO_INCREMENT PRIMARY KEY,
    version_id INT NOT NULL,
    child_type ENUM('VERBAL', 'NON_VERBAL') NOT NULL,
    total_weighted_score INT NOT NULL,
    autism_index DECIMAL(5, 2) NOT NULL,
    FOREIGN KEY (version_id) REFERENCES scoring_versions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_mapping (version_id, child_type, total_weighted_score)
);

-- 2. Modify Severity Conversions Table
-- We need to drop existing columns and add new ones, or recreate the table.
-- Since this is dev, we can recreate it to be clean.

DROP TABLE IF EXISTS severity_conversions;

CREATE TABLE severity_conversions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    version_id INT NOT NULL,
    index_min DECIMAL(5, 2) NOT NULL, -- Min Autism Index
    index_max DECIMAL(5, 2) NOT NULL, -- Max Autism Index
    severity_label VARCHAR(50) NOT NULL,
    percentile_rank VARCHAR(50) NOT NULL,
    FOREIGN KEY (version_id) REFERENCES scoring_versions(id) ON DELETE CASCADE
);
