-- Create indexes for foreign keys so MySQL allows dropping the unique key
CREATE INDEX idx_ccgp_child_id ON child_card_game_progress (child_id);
CREATE INDEX idx_ccgp_card_id ON child_card_game_progress (card_id);
CREATE INDEX idx_ccgp_category_id ON child_card_game_progress (category_id);

-- Now drop the old unique key from child_card_game_progress
ALTER TABLE child_card_game_progress DROP INDEX uq_child_card_game_progress;

-- Add new unique key on (card_progress_id, category_id)
ALTER TABLE child_card_game_progress ADD UNIQUE KEY uq_child_card_game_progress_attempt (card_progress_id, category_id);

-- Add foreign key from child_card_game_progress to child_card_progress
ALTER TABLE child_card_game_progress ADD CONSTRAINT fk_child_card_game_progress_attempt FOREIGN KEY (card_progress_id) REFERENCES child_card_progress(id) ON DELETE CASCADE;

-- Add card_progress_id column to child_card_recordings
ALTER TABLE child_card_recordings ADD COLUMN card_progress_id INT NULL;

-- Populate card_progress_id for existing recordings
UPDATE child_card_recordings r
JOIN child_card_progress cp ON cp.child_id = r.child_id AND cp.card_id = r.card_id
SET r.card_progress_id = cp.id;

-- Add foreign key constraint to child_card_recordings
ALTER TABLE child_card_recordings ADD CONSTRAINT fk_child_card_recordings_attempt FOREIGN KEY (card_progress_id) REFERENCES child_card_progress(id) ON DELETE CASCADE;
