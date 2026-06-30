import { db } from '../config/db';
import * as ScoringModel from '../models/scoring';
import * as ChildModel from '../models/child';
import { processAssessment } from '../services/scoringService';

const runVerification = async () => {
    console.log("Starting Verification...");

    // 1. Setup Data
    console.log("1. Setting up Test Data...");
    // - Create Test User & Child
    const email = `test_${Date.now()}@test.com`;
    const [userResult] = await db.execute('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', ['Test User', email, 'hashed', 'PARENT']);
    const userId = (userResult as any).insertId;
    const [childResult] = await db.execute('INSERT INTO children (name, gender, dob, type, parent_id) VALUES (?, ?, ?, ?, ?)', ['Test Child', 'MALE', '2020-01-01', 'VERBAL', userId]);
    const childId = (childResult as any).insertId;

    // - Create Test Version
    const version = await ScoringModel.createVersion(`Verification v1 ${Date.now()}`);
    await ScoringModel.activateVersion(version.id);

    // - Create Subscale & Question
    const subscale = await ScoringModel.createSubscale('Test Sub', 'Test Sub En', 'VERBAL');
    const question = await ScoringModel.createQuestion(subscale.id, 'Q1?', 1);

    // - Create Scoring Conversion (Raw 3 -> Weighted 10)
    await ScoringModel.createScoringConversion({
        version_id: version.id,
        subscale_id: subscale.id,
        raw_min: 3,
        raw_max: 3,
        weighted_score: 10
    });

    // - Create Autism Index Mapping (Weighted 10 -> Index 5.5)
    await ScoringModel.createAutismIndexMappings([{
        version_id: version.id,
        child_type: 'VERBAL',
        total_weighted_score: 10,
        autism_index: 5.5
    }]);

    // - Create Severity Rule (Index 5-6 -> Moderate)
    await ScoringModel.createSeverityConversion({
        version_id: version.id,
        index_min: 5,
        index_max: 6,
        percentile_rank: '50th',
        severity_label: 'Moderate'
    });

    // 2. Run Assessment
    console.log("2. Running Assessment...");
    const answers = [{ questionId: question.id, answerValue: 3 }]; // Raw Score = 3

    try {
        const result = await processAssessment(childId, answers);
        console.log("Assessment Result:", result);

        // 3. Verify Output
        console.log("3. Verifying Results...");
        if (result.totalWeightedScore !== 10) throw new Error(`Expected Weighted Score 10, got ${result.totalWeightedScore}`);
        if (result.autismIndex !== 5.5) throw new Error(`Expected Autism Index 5.5, got ${result.autismIndex}`);
        if (result.severity !== 'Moderate') throw new Error(`Expected Severity Moderate, got ${result.severity}`);

        console.log("✅ VERIFICATION SUCCESSFUL!");
    } catch (e) {
        console.error("❌ VERIFICATION FAILED:", e);
    } finally {
        // Cleanup
        console.log("Cleaning up...");
        await db.execute('DELETE FROM children WHERE id = ?', [childId]);
        await db.execute('DELETE FROM users WHERE id = ?', [userId]);
        // Clean up version and rules cascades if foreign keys set, if not manually:
        // For now leave version or manual delete.
        // await db.execute('DELETE FROM scoring_versions WHERE id = ?', [version.id]);
        process.exit(0);
    }
};

runVerification();
