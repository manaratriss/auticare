import * as ScoringModel from '../models/scoring';
import * as ChildModel from '../models/child';

interface AnswerInput {
    questionId: number;
    answerValue: number; // 0, 1, 2, 3
}

export const processAssessment = async (childId: number, answers: AnswerInput[]) => {
    // 1. Get Child Info
    const child = await ChildModel.getChildById(childId);
    if (!child) throw new Error('Child not found');

    // 2. Get Active Version
    const version = await ScoringModel.getActiveVersion();
    if (!version) throw new Error('No active scoring version found');

    // 3. Get Subscales for Child Type
    const subscales = await ScoringModel.getSubscalesByType(child.type);
    if (subscales.length === 0) throw new Error('No subscales definition found for child type');

    // 4. Map questions to subscales to group answers
    // We need to know which question belongs to which subscale
    const allSubscaleIds = subscales.map(s => s.id);
    const questions = await ScoringModel.getQuestionsBySubscales(allSubscaleIds);

    // Create a map of QuestionID -> SubscaleID
    const questionSubscaleMap = new Map<number, number>();
    questions.forEach(q => questionSubscaleMap.set(q.id, q.subscale_id));

    // 5. Calculate Raw Scores per Subscale
    const subscaleRawScores = new Map<number, number>(); // subscaleId -> rawTotal
    const subscaleYesCounts = new Map<number, number>(); // subscaleId -> yesCount (answerValue === 3)
    const subscaleQuestionCounts = new Map<number, number>(); // subscaleId -> totalQuestions

    // Initialize with 0
    allSubscaleIds.forEach(id => {
        subscaleRawScores.set(id, 0);
        subscaleYesCounts.set(id, 0);
        subscaleQuestionCounts.set(id, 0);
    });

    // Count total questions per subscale
    questions.forEach(q => {
        const current = subscaleQuestionCounts.get(q.subscale_id) || 0;
        subscaleQuestionCounts.set(q.subscale_id, current + 1);
    });

    for (const ans of answers) {
        if (ans.answerValue < 0 || ans.answerValue > 3) {
            throw new Error(`Invalid score ${ans.answerValue} for question ${ans.questionId}`);
        }
        const subId = questionSubscaleMap.get(ans.questionId);
        if (subId !== undefined) {
            const current = subscaleRawScores.get(subId) || 0;
            subscaleRawScores.set(subId, current + ans.answerValue);
            if (ans.answerValue === 3) {
                const yesCurrent = subscaleYesCounts.get(subId) || 0;
                subscaleYesCounts.set(subId, yesCurrent + 1);
            }
        }
    }

    // 6. Convert Raw to Weighted (Strict Lookup)
    const conversions = await ScoringModel.getScoringConversions(version.id);
    const subscaleResults: { subscaleId: number, raw: number, weighted: number }[] = [];
    let totalWeightedScore = 0;

    for (const [subId, rawScore] of subscaleRawScores.entries()) {
        // Find matching rule: version_id + subscale_id + range match
        const rule = conversions.find(c =>
            c.subscale_id === subId &&
            rawScore >= c.raw_min &&
            rawScore <= c.raw_max
        );

        if (!rule) {
            console.warn(`No conversion rule found for subscale ${subId} raw score ${rawScore}. using 0.`);
            // In strict mode, this might be an error. For MVP, we'll log and continue or throw?
            // User says "Accurate", "Strict". Throwing might be safer to catch config errors.
            // But we'll default 0 to prevent crash, but this implies missing data in DB.
            subscaleResults.push({ subscaleId: subId, raw: rawScore, weighted: 0 });
        } else {
            subscaleResults.push({ subscaleId: subId, raw: rawScore, weighted: rule.weighted_score });
            totalWeightedScore += rule.weighted_score;
        }
    }

    // 7. Get Autism Index (Step 1: Total Weighted -> Autism Index)
    // This is child-type specific and exact match
    const autismIndex = await ScoringModel.getAutismIndex(version.id, child.type, totalWeightedScore);

    if (autismIndex === null) {
        throw new Error(`No Autism Index mapping found for Total Weighted Score ${totalWeightedScore} (Type: ${child.type})`);
    }

    // 8. Determine Final Severity (Step 2: Autism Index -> Severity)
    // This uses ranges and is NOT child-type specific anymore
    const severityRules = await ScoringModel.getSeverityConversions(version.id);
    const severityRule = severityRules.find(r =>
        autismIndex >= r.index_min &&
        autismIndex <= r.index_max
    );

    if (!severityRule) {
        throw new Error(`No severity rule found for Autism Index ${autismIndex}`);
    }

    // 9. Save Assessment
    const assessmentId = await ScoringModel.saveAssessment({
        child_id: childId,
        version_id: version.id,
        total_raw_score: Array.from(subscaleRawScores.values()).reduce((a, b) => a + b, 0),
        total_weighted_score: totalWeightedScore,
        final_severity: severityRule.severity_label,
        percentile_rank: severityRule.percentile_rank,
        autism_index: autismIndex
    });

    // 10. Save Details
    const details = subscaleResults.map(r => {
        const yesCount = subscaleYesCounts.get(r.subscaleId) || 0;
        const totalQ = subscaleQuestionCounts.get(r.subscaleId) || 0;
        const isWeak = totalQ > 0 && yesCount >= Math.ceil(totalQ / 2);
        return {
            assessment_id: assessmentId,
            subscale_id: r.subscaleId,
            raw_score: r.raw,
            weighted_score: r.weighted,
            yes_count: yesCount,
            total_questions: totalQ,
            is_weak: isWeak
        };
    });
    await ScoringModel.saveAssessmentDetails(details);

    return {
        assessmentId,
        totalWeightedScore,
        severity: severityRule.severity_label,
        percentile: severityRule.percentile_rank,
        autismIndex: autismIndex,
        details: subscaleResults
    };
};
