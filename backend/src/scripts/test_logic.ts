const API_URL = 'http://localhost:3000/api';

const runTest = async () => {
    try {
        console.log('🧪 Starting End-to-End Verification (Debug Mode)...');

        // Helper for fetch
        const post = async (endpoint: string, data: any, token?: string) => {
            const headers: any = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const res = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers,
                body: JSON.stringify(data)
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(`${res.status} ${res.statusText}: ${text}`);
            }
            return res.json();
        };

        const get = async (endpoint: string, token: string) => {
            const headers: any = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;
            const res = await fetch(`${API_URL}${endpoint}`, { headers });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(`${res.status} ${res.statusText}: ${text}`);
            }
            return res.json();
        }

        // 1. Login as Parent
        console.log('🔹 Logging in as Parent...');
        const parentLoginRes = await post('/auth/login', {
            email: 'parent@auticare.com',
            password: 'password123'
        });
        const parentToken = parentLoginRes.token;
        console.log('✅ Parent Login Successful');

        // 2. Fetch Children
        console.log('🔹 Fetching Children...');
        // The API route for fetching children for a logged in user might be /api/children/ (GET) based on typical REST or /api/children/my
        // Looking at backend routes (childRoutes.ts not viewed but guessed) or seed.
        // Let's assume GET /children returns list for logged in user.
        // Wait, earlier inspection of list_dir showed `childRoutes.ts`.
        // I will try `GET /children`.
        const children = await get('/children', parentToken);
        console.log('🔹 Children Found:', JSON.stringify(children, null, 2));

        if (!children || children.length === 0) {
            throw new Error('No children found for parent. Seeding issue?');
        }

        const childId = children[0].id; // Use dynamic ID
        console.log(`🔹 Using Child ID: ${childId}`);

        // 3. Submit Assessment
        console.log(`🔹 Submitting Assessment for Child ID ${childId}...`);

        // 6 Subscales * 2 Questions each = 12 Questions.
        // We simulate Max Score: All 3s.
        const answers = [];
        for (let i = 1; i <= 12; i++) {
            answers.push({ questionId: i, answerValue: 3 });
        }

        const assessRes = await post('/assessments/submit', {
            childId: childId,
            answers: answers
        }, parentToken);

        console.log('🔹 Assessment Result:', JSON.stringify(assessRes, null, 2));

        // Verification
        if (assessRes.totalWeightedScore === 18 && assessRes.severity === 'High') {
            console.log('✅✅✅ VERIFICATION PASSED: Score Logic is Correct!');
        } else {
            console.error('❌❌❌ VERIFICATION FAILED: Scores do not match expected values.');
            process.exit(1);
        }

    } catch (error: any) {
        console.error('❌ Test Failed:', error.message);
        process.exit(1);
    }
};

runTest();
