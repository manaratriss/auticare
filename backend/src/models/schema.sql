CREATE DATABASE IF NOT EXISTS auticare_db;
USE auticare_db;

-- Users Table (RBAC)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'PARENT', 'SUPERVISOR') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Children Table
CREATE TABLE IF NOT EXISTS children (
    id INT AUTO_INCREMENT PRIMARY KEY,
    parent_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    dob DATE NOT NULL,
    gender ENUM('MALE', 'FEMALE') NOT NULL,
    type ENUM('VERBAL', 'NON_VERBAL') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Scoring Table Versions (The "Brain" of the logic)
CREATE TABLE IF NOT EXISTS scoring_versions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    version_name VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Subscales
CREATE TABLE IF NOT EXISTS subscales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title_ar VARCHAR(255) NOT NULL,
    title_en VARCHAR(255),
    child_type ENUM('VERBAL', 'NON_VERBAL', 'BOTH') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Questions
CREATE TABLE IF NOT EXISTS questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subscale_id INT NOT NULL,
    text_ar TEXT NOT NULL,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subscale_id) REFERENCES subscales(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Raw to Weighted Conversion Rules
CREATE TABLE IF NOT EXISTS scoring_conversions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    version_id INT NOT NULL,
    subscale_id INT NOT NULL,
    raw_min INT NOT NULL,
    raw_max INT NOT NULL,
    weighted_score INT NOT NULL,
    FOREIGN KEY (version_id) REFERENCES scoring_versions(id) ON DELETE CASCADE,
    FOREIGN KEY (subscale_id) REFERENCES subscales(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Final Severity Conversion (Legacy - Will be updated by migration)
CREATE TABLE IF NOT EXISTS severity_conversions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    version_id INT NOT NULL,
    child_type ENUM('VERBAL', 'NON_VERBAL') NOT NULL,
    total_min INT NOT NULL,
    total_max INT NOT NULL,
    percentile_rank VARCHAR(50) NOT NULL,
    severity_label VARCHAR(50) NOT NULL,
    autism_index INT, 
    FOREIGN KEY (version_id) REFERENCES scoring_versions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Assessments
CREATE TABLE IF NOT EXISTS assessments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    child_id INT NOT NULL,
    version_id INT NOT NULL,
    date_taken DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_raw_score INT,
    total_weighted_score INT,
    final_severity VARCHAR(50),
    percentile_rank VARCHAR(50),
    FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE,
    FOREIGN KEY (version_id) REFERENCES scoring_versions(id)
) ENGINE=InnoDB;

-- Detailed Assessment Results
CREATE TABLE IF NOT EXISTS assessment_details (
    id INT AUTO_INCREMENT PRIMARY KEY,
    assessment_id INT NOT NULL,
    subscale_id INT NOT NULL,
    raw_score INT NOT NULL,
    weighted_score INT NOT NULL,
    yes_count INT NOT NULL DEFAULT 0,
    total_questions INT NOT NULL DEFAULT 0,
    is_weak BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE,
    FOREIGN KEY (subscale_id) REFERENCES subscales(id)
) ENGINE=InnoDB;

-- Subscale Instructions (one per subscale)
CREATE TABLE IF NOT EXISTS subscale_instructions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subscale_id INT NOT NULL UNIQUE,
    general_content LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (subscale_id) REFERENCES subscales(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Instruction content per severity label (dynamic, matches severity_conversions labels)
CREATE TABLE IF NOT EXISTS instruction_severity_content (
    id INT AUTO_INCREMENT PRIMARY KEY,
    instruction_id INT NOT NULL,
    severity_label VARCHAR(100) NOT NULL,
    content LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (instruction_id) REFERENCES subscale_instructions(id) ON DELETE CASCADE,
    UNIQUE KEY uq_instruction_severity (instruction_id, severity_label)
) ENGINE=InnoDB;
