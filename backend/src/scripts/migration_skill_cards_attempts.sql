-- 1. Drop the unique key constraint from child_card_progress
ALTER TABLE child_card_progress DROP INDEX uq_child_card_progress;

-- 2. Add card_progress_id column to child_card_game_progress
ALTER TABLE child_card_game_progress ADD COLUMN card_progress_id INT NULL;

-- 3. Populate card_progress_id by matching existing records
UPDATE child_card_game_progress gp
JOIN child_card_progress cp ON cp.child_id = gp.child_id AND cp.card_id = gp.card_id
SET gp.card_progress_id = cp.id;

-- 4. Delete any orphaned rows that couldn't be matched (if any)
DELETE FROM child_card_game_progress WHERE card_progress_id IS NULL;

-- 5. Make card_progress_id NOT NULL
ALTER TABLE child_card_game_progress MODIFY COLUMN card_progress_id INT NOT NULL;

-- 6. Drop old unique key from child_card_game_progress
ALTER TABLE child_card_game_progress DROP INDEX uq_child_card_game_progress;

-- 7. Add new unique key on (card_progress_id, category_id)
ALTER TABLE child_card_game_progress ADD UNIQUE KEY uq_child_card_game_progress_attempt (card_progress_id, category_id);

-- 8. Add foreign key from child_card_game_progress to child_card_progress
ALTER TABLE child_card_game_progress ADD CONSTRAINT fk_child_card_game_progress_attempt FOREIGN KEY (card_progress_id) REFERENCES child_card_progress(id) ON DELETE CASCADE;

-- 9. Add card_progress_id column to child_card_recordings
ALTER TABLE child_card_recordings ADD COLUMN card_progress_id INT NULL;

-- 10. Populate card_progress_id for existing recordings
UPDATE child_card_recordings r
JOIN child_card_progress cp ON cp.child_id = r.child_id AND cp.card_id = r.card_id
SET r.card_progress_id = cp.id;

-- 11. Add foreign key constraint to child_card_recordings
ALTER TABLE child_card_recordings ADD CONSTRAINT fk_child_card_recordings_attempt FOREIGN KEY (card_progress_id) REFERENCES child_card_progress(id) ON DELETE CASCADE;
