import { db } from '../config/db';
import { hashPassword } from '../utils/auth';

const seed = async () => {
    try {
        console.log('🌱 Seeding database (V2 Logic)...');

        // 0. Clean Database
        await db.execute('SET FOREIGN_KEY_CHECKS = 0');
        const tables = [
            'instruction_severity_content', 'subscale_instructions', 'assessment_details', 'assessments', 'severity_conversions', 
            'autism_index_mapping', 'scoring_conversions', 'questions', 
            'subscales', 'scoring_versions', 'children', 'users'
        ];
        for (const table of tables) {
            try {
                await db.execute(`TRUNCATE table ${table}`);
            } catch (e) {
                // Table might not exist yet if migration failed partially
            }
        }
        await db.execute('SET FOREIGN_KEY_CHECKS = 1');

        console.log('🧹 Database cleaned.');

        // 1. Create Users
        const hashedPassword = await hashPassword('password123');
        await db.execute('INSERT INTO users (id, name, email, password_hash, role) VALUES (1, "Admin User", "admin@auticare.com", ?, "ADMIN")', [hashedPassword]);
        await db.execute('INSERT INTO users (id, name, email, password_hash, role) VALUES (2, "Parent User", "parent@auticare.com", ?, "PARENT")', [hashedPassword]);

        // 1.5 Create Child (Verbal)
        await db.execute('INSERT INTO children (id, parent_id, name, dob, gender, type) VALUES (1, 2, "Ahmed", "2018-01-01", "MALE", "VERBAL")');

        // 2. Create Scoring Version
        await db.execute('INSERT INTO scoring_versions (id, version_name, is_active) VALUES (1, "v1.0.0", TRUE)');

        // 3. Create Subscales
        const subscales = [
            { id: 1, title: 'التفاعل الاجتماعي', type: 'VERBAL' },
            { id: 2, title: 'التواصل اللفظي', type: 'VERBAL' },
            { id: 3, title: 'السلوكيات المتكررة', type: 'VERBAL' },
            { id: 4, title: 'التطور الحسي', type: 'VERBAL' },
            { id: 5, title: 'الانتباه والتركيز', type: 'VERBAL' },
            { id: 6, title: 'الاستجابة الانفعالية', type: 'VERBAL' },
            { id: 7, title: 'التفاعل الاجتماعي', type: 'NON_VERBAL' },
            { id: 8, title: 'التواصل غير اللفظي', type: 'NON_VERBAL' },
            { id: 9, title: 'السلوكيات المتكررة', type: 'NON_VERBAL' },
            { id: 10, title: 'التطور الحسي', type: 'NON_VERBAL' }
        ];

        for (const s of subscales) {
            await db.execute('INSERT INTO subscales (id, title_ar, child_type) VALUES (?, ?, ?)', [s.id, s.title, s.type]);
        }

        // 4. Create Questions (2 per subscale)
        let questionId = 1;
        for (const s of subscales) {
            await db.execute('INSERT INTO questions (id, subscale_id, text_ar, sort_order) VALUES (?, ?, ?, ?)',
                [questionId++, s.id, `سؤال تجريبي 1 لـ ${s.title}`, 1]);
            await db.execute('INSERT INTO questions (id, subscale_id, text_ar, sort_order) VALUES (?, ?, ?, ?)',
                [questionId++, s.id, `سؤال تجريبي 2 لـ ${s.title}`, 2]);
        }

        // 5. Scoring Conversions
        for (const s of subscales) {
            await db.execute('INSERT INTO scoring_conversions (version_id, subscale_id, raw_min, raw_max, weighted_score) VALUES (1, ?, 0, 2, 1)', [s.id]);
            await db.execute('INSERT INTO scoring_conversions (version_id, subscale_id, raw_min, raw_max, weighted_score) VALUES (1, ?, 3, 4, 2)', [s.id]);
            await db.execute('INSERT INTO scoring_conversions (version_id, subscale_id, raw_min, raw_max, weighted_score) VALUES (1, ?, 5, 6, 3)', [s.id]);
        }

        // 6. Autism Index Mapping (V2 Logic)
        // Verbal Max Weighted = 18, Non-Verbal Max Weighted = 12
        for (let i = 0; i <= 18; i++) {
            const index = 40 + (i * 5); // Simple linear mapping for demo
            await db.execute('INSERT INTO autism_index_mapping (version_id, child_type, total_weighted_score, autism_index) VALUES (1, "VERBAL", ?, ?)', [i, index]);
        }
        for (let i = 0; i <= 12; i++) {
            const index = 40 + (i * 7); // Simple linear mapping for demo
            await db.execute('INSERT INTO autism_index_mapping (version_id, child_type, total_weighted_score, autism_index) VALUES (1, "NON_VERBAL", ?, ?)', [i, index]);
        }

        // 7. Severity Conversions (V2 Logic: Index -> Severity)
        const severities = [
            { min: 0, max: 60, perc: '<30', label: 'Very Low' },
            { min: 61, max: 90, perc: '30-70', label: 'Average' },
            { min: 91, max: 150, perc: '>90', label: 'High' }
        ];

        for (const sev of severities) {
            await db.execute('INSERT INTO severity_conversions (version_id, index_min, index_max, percentile_rank, severity_label) VALUES (1, ?, ?, ?, ?)',
                [sev.min, sev.max, sev.perc, sev.label]);
        }

        // 8. Sample Subscale Instructions (for ALL subscales)
        const sampleInstructions = [
            {
                subscaleId: 1,
                general: `## إرشادات عامة للتفاعل الاجتماعي\n\n- **شجعي الطفل على التواصل البصري تدريجياً**\n- استخدمي الألعاب التفاعلية المشتركة\n- درّبيه على الرد عند مناداة اسمه`,
                severities: {
                    'Very Low': `## للحالة البسيطة\n\n- زودي التفاعل مع أطفال آخرين\n- استخدمي ألعاب الأدوار والتمثيل\n- شجعيه على المشاركة في الأنشطة الجماعية`,
                    'Average': `## للحالة المتوسطة\n\n- استخدمي صور وكروت للتعبير عن المشاعر\n- تدخلي مبكراً قبل تفاقم العزلة\n- كرري الأنشطة الاجتماعية يومياً`,
                    'High': `## للحالة الشديدة\n\n- ركزي على التواصل البصري أولاً\n- استخدمي تواصل بديل (إشارة - صورة)\n- جلسات قصيرة (10-15 دقيقة)\n- قد يحتاج خطة مع متخصص`
                }
            },
            {
                subscaleId: 2,
                general: `## إرشادات عامة للتواصل اللفظي\n\n- تحدثي معه ببطء ووضوح\n- كرري الكلمات والجمل البسيطة\n- استخدمي الإشارات مع الكلام\n- شجعيه على تقليد الأصوات`,
                severities: {
                    'Very Low': `## للحالة البسيطة\n\n- وسّعي مفرداته تدريجياً\n- استخدمي كتب وقصص مصورة\n- اسمحي له بوقت للرد`,
                    'Average': `## للحالة المتوسطة\n\n- استخدمي صور وكروت للتواصل\n- درّبيه على جمل قصيرة\n- كرري الأنشطة يومياً`,
                    'High': `## للحالة الشديدة\n\n- ركزي على كلمات مفردة أولاً\n- استخدمي تواصل بديل (إشارة - صورة - لوح تواصل)\n- جلسات قصيرة جداً\n- استشيري متخصص نطق وتخاطب`
                }
            },
            {
                subscaleId: 3,
                general: `## إرشادات للسلوكيات المتكررة\n\n### قبل النوبة (علامات تحذيرية)\n- توتر وحركة زيادة\n- صراخ خفيف أو تذمر\n- رفض فجأة\n- يغطي ودانه أو عينه\n\n### هنا تدخلي بسرعة\n- قللي الصوت والإضاءة\n- خديه لمكان هادي\n- استخدمي كلام بسيط\n\n### أثناء النوبة\n- الأهم: متزعقيش ومتجادليش\n- خليكِ هادية وصوتك منخفض\n- بعدي أي حاجة ممكن تأذيه\n- كرري جملة قصيرة: "أنا معاك"\n\n### بعد النوبة\n- متلوميش ولا تعاقبيه\n- حضن واحتواء\n- علميه بديل: "لما تزعل قول: عايز أرتاح"`,
                severities: {
                    'Very Low': `## للحالة البسيطة\n\n- علميه يعبر بالكلام\n- دربيه على "أنا زعلان / محتاج"\n- روتين ثابت يومي`,
                    'Average': `## للحالة المتوسطة\n\n- استخدمي صور أو كروت للتعبير\n- تدخلي بدري قبل ما النوبة تكبر\n- فترات راحة كتير\n- تدريبه على التهدئة (كرة ضغط - تنفس بسيط)`,
                    'High': `## للحالة الشديدة\n\n- ركزي على الأمان الأول\n- استخدمي تواصل بديل (إشارة - صورة)\n- جلسات قصيرة (10-15 دقيقة)\n- فترات راحة كتير جداً\n- ممكن يحتاج خطة مع متخصص\n\n| الوقت | النشاط | المدة |\n|-------|--------|------|\n| الصباح | روتين النظافة | 30 دقيقة |\n| الصباح | نشاط تخاطب | 30-45 دقيقة |\n| منتصف اليوم | وقت الأكل | تدريب مهارات |\n| بعد الظهر | تدريب سلوك | 30 دقيقة |`
                }
            },
            {
                subscaleId: 4,
                general: `## إرشادات عامة للتطور الحسي\n\n- راقبي ردود أفعاله تجاه الأصوات والأضواء\n- وفّري بيئة هادئة عند الحاجة\n- قدمي له تجارب حسية متنوعة تدريجياً`,
                severities: {
                    'Very Low': `## للحالة البسيطة\n\n- عرّضيه لأصوات وملامس مختلفة تدريجياً\n- استخدمي ألعاب حسية (صلبة - ناعمة - باردة)`,
                    'Average': `## للحالة المتوسطة\n\n- وفّري مكان هادي للراحة الحسية\n- قللي المثيرات في البيئة\n- درّبيه على التقبل تدريجياً`,
                    'High': `## للحالة الشديدة\n\n- ركزي على بيئة آمنة وهادئة\n- تجنبي المثيرات القوية تماماً\n- استخدمي أدوات حسية متخصصة (سماعات تخفيف - نظارات)\n- استشيري معالج مهني`
                }
            },
            {
                subscaleId: 5,
                general: `## إرشادات عامة للانتباه والتركيز\n\n- قسّمي المهام لخطوات صغيرة\n- وفّري بيئة خالية من المشتتات\n- استخدمي مؤقت بصري (رمل - ألوان)`,
                severities: {
                    'Very Low': `## للحالة البسيطة\n\n- زيدي وقت التركيز تدريجياً\n- استخدمي أنشطة ممتعة تحفز التركيز`,
                    'Average': `## للحالة المتوسطة\n\n- جلسات قصيرة مع فترات راحة\n- استخدمي صور وجداول يومية\n- كرري الروتين يومياً`,
                    'High': `## للحالة الشديدة\n\n- ركزي على مهمة واحدة في كل مرة\n- جلسات قصيرة جداً (5-10 دقيقة)\n- استخدمي تعزيز فوري (مكافأة مباشرة)\n- وفّري بيئة بسيطة جداً`
                }
            },
            {
                subscaleId: 6,
                general: `## إرشادات عامة للاستجابة الانفعالية\n\n- ساعديه على تسمية مشاعره\n- علميه استراتيجيات التهدئة\n- كوني قدوة في الهدوء والصبر`,
                severities: {
                    'Very Low': `## للحالة البسيطة\n\n- علميه يقول "أنا زعلان" أو "أنا خايف"\n- استخدمي قصص عن المشاعر`,
                    'Average': `## للحالة المتوسطة\n\n- استخدمي كروت المشاعر\n- درّبيه على التنفس العميق\n- وفّري مكان هادئ للتهدئة`,
                    'High': `## للحالة الشديدة\n\n- ركزي على الأمان أولاً\n- استخدمي روتين ثابت للتهدئة\n- قد يحتاج دعم من متخصص\n- تعلمي قراءة علاماته المبكرة`
                }
            },
            {
                subscaleId: 7,
                general: `## إرشادات عامة للتفاعل الاجتماعي (غير لفظي)\n\n- شجعي التواصل البصري بالإشارة واللمس\n- استخدمي الألعاب التفاعلية\n- درّبيه على الرد عند مناداة اسمه بالإشارة`,
                severities: {
                    'Very Low': `## للحالة البسيطة\n\n- زودي فرص اللعب المشترك\n- استخدمي الألعاب التفاعلية بالتناوب\n- شجعيه على المشاركة بالإشارة`,
                    'Average': `## للحالة المتوسطة\n\n- استخدمي صور وكروت للتعبير\n- تدخلي مبكراً قبل الانعزال\n- كرري الأنشطة الاجتماعية يومياً`,
                    'High': `## للحالة الشديدة\n\n- ركزي على التواصل البصري واللمس\n- استخدمي لوح تواصل أو إشارات\n- جلسات قصيرة جداً\n- قد يحتاج خطة مع متخصص`
                }
            },
            {
                subscaleId: 8,
                general: `## إرشادات عامة للتواصل غير اللفظي\n\n- استخدمي الإشارات البسيطة (إشارة - إيماء)\n- درّبيه على الإشارة لما يحتاجه\n- وفّري لوح تواصل بصري`,
                severities: {
                    'Very Low': `## للحالة البسيطة\n\n- علميه إشارات بسيطة (عايز - خلاص - كمان)\n- استخدمي صور يومية (أكل - شرب - نوم)`,
                    'Average': `## للحالة المتوسطة\n\n- وسّعي لوح التواصل\n- اربطي الصور بالمواقف الحقيقية\n- كرري استخدام الكروت يومياً`,
                    'High': `## للحالة الشديدة\n\n- ركزي على إشارات أساسية فقط\n- استخدمي لوح تواصل متخصص (PECS)\n- استشيري متخصص تخاطب\n- جلسات قصيرة ومكررة`
                }
            },
            {
                subscaleId: 9,
                general: `## إرشادات عامة للسلوكيات المتكررة (غير لفظي)\n\n- راقبي محفزات النوبة\n- وفّري روتين ثابت\n- علميه طريقة آمنة للتعبير عن الضيق`,
                severities: {
                    'Very Low': `## للحالة البسيطة\n\n- علميه يطلب المساعدة بالإشارة\n- روتين ثابت يومي\n- وفّري بديل آمن للسلوك المتكرر`,
                    'Average': `## للحالة المتوسطة\n\n- استخدمي كروت للتنبيه قبل التغيير\n- تدخلي مبكراً\n- كرة ضغط أو ألعاب حسية للتهدئة`,
                    'High': `## للحالة الشديدة\n\n- ركزي على الأمان أولاً\n- روتين صارم وثابت\n- وفّري مكان آمن للتهدئة\n- استشيري متخصص سلوك`
                }
            },
            {
                subscaleId: 10,
                general: `## إرشادات عامة للتطور الحسي (غير لفظي)\n\n- راقبي ردود أفعاله الحسية\n- وفّري بيئة مناسبة لحاجاته\n- قدّمي تجارب حسية ببطء`,
                severities: {
                    'Very Low': `## للحالة البسيطة\n\n- عرّضيه لتجارب حسية متنوعة\n- استخدمي ألعاب ملموسة ومختلفة الملمس`,
                    'Average': `## للحالة المتوسطة\n\n- وفّري مكان هادي للراحة\n- قللي الأصوات والأضواء القوية\n- درّبيه على التقبل تدريجياً`,
                    'High': `## للحالة الشديدة\n\n- بيئة هادئة جداً\n- تجنبي المثيرات القوية تماماً\n- استخدمي أدوات حسية متخصصة\n- استشيري معالج مهني`
                }
            }
        ];

        for (const instr of sampleInstructions) {
            const [result] = await db.execute(
                'INSERT INTO subscale_instructions (subscale_id, general_content) VALUES (?, ?)',
                [instr.subscaleId, instr.general]
            );
            const instructionId = (result as any).insertId;

            for (const [label, content] of Object.entries(instr.severities)) {
                await db.execute(
                    'INSERT INTO instruction_severity_content (instruction_id, severity_label, content) VALUES (?, ?, ?)',
                    [instructionId, label, content as string]
                );
            }
        }

        console.log('✅ Database seeded successfully with V2 logic!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

seed();
