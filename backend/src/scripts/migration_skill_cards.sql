CREATE TABLE IF NOT EXISTS educational_cards (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title_ar VARCHAR(255) NOT NULL,
    description TEXT NULL,
    image_url VARCHAR(500) NOT NULL,
    audio_url VARCHAR(500) NOT NULL,
    child_type ENUM('VERBAL', 'NON_VERBAL', 'BOTH') NOT NULL,
    sequence_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_educational_cards_sequence (child_type, is_active, sequence_order)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS educational_card_games (
    id INT AUTO_INCREMENT PRIMARY KEY,
    card_id INT NOT NULL,
    category_id INT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    FOREIGN KEY (card_id) REFERENCES educational_cards(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES game_categories(id) ON DELETE RESTRICT,
    UNIQUE KEY uq_educational_card_category (card_id, category_id),
    INDEX idx_educational_card_games_order (card_id, sort_order)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS child_card_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    child_id INT NOT NULL,
    card_id INT NOT NULL,
    status ENUM('OPENED', 'COMPLETED') NOT NULL DEFAULT 'OPENED',
    opened_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    audio_completed_at DATETIME NULL,
    completed_at DATETIME NULL,
    timing_warning_count INT NOT NULL DEFAULT 0,
    FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE,
    FOREIGN KEY (card_id) REFERENCES educational_cards(id) ON DELETE RESTRICT,
    UNIQUE KEY uq_child_card_progress (child_id, card_id),
    INDEX idx_child_card_opened_at (child_id, opened_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS child_card_game_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    child_id INT NOT NULL,
    card_id INT NOT NULL,
    category_id INT NOT NULL,
    completed_at DATETIME NULL,
    timing_warning_count INT NOT NULL DEFAULT 0,
    FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE,
    FOREIGN KEY (card_id) REFERENCES educational_cards(id) ON DELETE RESTRICT,
    FOREIGN KEY (category_id) REFERENCES game_categories(id) ON DELETE RESTRICT,
    UNIQUE KEY uq_child_card_game_progress (child_id, card_id, category_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS child_card_recordings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    child_id INT NOT NULL,
    card_id INT NOT NULL,
    audio_url VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE,
    FOREIGN KEY (card_id) REFERENCES educational_cards(id) ON DELETE RESTRICT,
    INDEX idx_child_card_recordings (child_id, card_id, created_at)
) ENGINE=InnoDB;
