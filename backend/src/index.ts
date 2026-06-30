// import express from 'express';
// import cors from 'cors';
// import authRoutes from './routes/authRoutes';

// const app = express();
// const PORT = 3000;

// app.use(cors());
// app.use(express.json());


// // سجل لنا أي طلب يصل للسيرفر لنعرف أين يذهب
// app.use((req, res, next) => {
//     console.log(`تم استلام طلب: ${req.method} ${req.url}`);
//     next();
// });

// // تعريف المسار الأساسي
// app.use('/api/auth', authRoutes);


// app.get('/', (req, res) => {
//     res.json({ message: 'السيرفر يعمل!' });
// });



// app.listen(PORT, () => {
//     console.log(`السيرفر يعمل على بورت ${PORT}`);
// });
// import express from 'express';
// import cors from 'cors';
// import authRoutes from './routes/authRoutes';
// import childRoutes from './routes/childRoutes';
// import skillCardRoutes from './routes/skillCardRoutes'; // 1. أضيفي هذا الاستيراد
// import gameRoutes from './routes/gameRoutes';
// const app = express();
// const PORT = 3000;

// app.use(cors());
// app.use(express.json());

// app.use((req, res, next) => {
//     console.log(`تم استلام طلب: ${req.method} ${req.url}`);
//     next();
// });

// // المسارات
// app.use('/api/auth', authRoutes);
// // app.use('/api/children', childRoutes);
// app.use('/api/children', (req, res) => {
//     console.log("تم استقبال الطلب في المسار المباشر!");
//     res.status(200).json({ status: "success" });
// });
// // 
// app.use('/api/skill-cards', skillCardRoutes); // 2. أضيفي هذا السطر
// app.use('/api/games', gameRoutes);
// app.get('/', (req, res) => {
//     res.json({ message: 'السيرفر يعمل!' });
// });

// app.listen(PORT, () => {
//     console.log(`السيرفر يعمل على بورت ${PORT}`);
// });
// import express from 'express';
// import cors from 'cors';
// import authRoutes from './routes/authRoutes';
// import childRoutes from './routes/childRoutes';
// import skillCardRoutes from './routes/skillCardRoutes';
// import gameRoutes from './routes/gameRoutes';

// const app = express();
// const PORT = 3000;

// app.use(cors());
// app.use(express.json());

// app.use((req, res, next) => {
//     console.log(req.method, req.url);
//     next();
// });

// app.use('/api/auth', authRoutes);
// app.use('/api/children', childRoutes);
// app.use('/api/skill-cards', skillCardRoutes);
// app.use('/api/games', gameRoutes);

// app.get('/', (req, res) => {
//     res.json({ message: 'ok' });
// });

// app.listen(PORT, () => {
//     console.log('Server started on port', PORT);
// });

// import express from 'express';
// import cors from 'cors';
// import authRoutes from './routes/authRoutes';
// import childRoutes from './routes/childRoutes';
// import skillCardRoutes from './routes/skillCardRoutes';
// import gameRoutes from './routes/gameRoutes';
// import adminRoutes from './routes/adminRoutes';
// import assessmentRoutes from './routes/assessmentRoutes';
// const app = express();
// const PORT = 3000;

// app.use(cors());
// app.use(express.json());

// app.use((req, res, next) => {
//     console.log(req.method, req.url);
//     next();
// });

// app.use('/api/auth', authRoutes);
// app.use('/api/children', childRoutes);
// app.use('/api/skill-cards', skillCardRoutes);
// app.use('/api/games', gameRoutes);
// app.use('/api/admin', adminRoutes);
// app.use('/api/assessments', assessmentRoutes);

// app.get('/', (req, res) => {
//     res.json({ message: 'ok' });
// });

// app.listen(PORT, () => {
//     console.log('Server started on port', PORT);
// });




import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes';
import childRoutes from './routes/childRoutes';
import skillCardRoutes from './routes/skillCardRoutes';
import gameRoutes from './routes/gameRoutes';
import adminRoutes from './routes/adminRoutes';
import assessmentRoutes from './routes/assessmentRoutes';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use((req, res, next) => {
    console.log(req.method, req.url);
    next();
});

app.use('/api/auth', authRoutes);
app.use('/api/children', childRoutes);
app.use('/api/skill-cards', skillCardRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/assessments', assessmentRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'ok' });
});

app.listen(PORT, () => {
    console.log('Server started on port', PORT);
});