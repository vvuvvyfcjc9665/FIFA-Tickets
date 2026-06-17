const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 3000;

// =========================
// Database
// =========================
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'fifa_tickets_db'
};

// =========================
// Middleware
// =========================
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
    console.log("➡️ REQUEST:", req.method, req.url);
    next();
});

// =========================
// Home
// =========================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// =========================
// BOOK API
// =========================
app.post('/api/book', async (req, res) => {
    const { full_name, email, match_name, tickets_count, total_price } = req.body;

    try {
        const connection = await mysql.createConnection(dbConfig);

        const sql = `
            INSERT INTO bookings (full_name, email, match_name, tickets_count, total_price)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await connection.execute(sql, [
            full_name,
            email,
            match_name,
            tickets_count,
            total_price
        ]);

        await connection.end();

        return res.json({
            status: 'success',
            message: 'تم الحجز بنجاح',
            id: result.insertId
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            status: 'error',
            message: 'خطأ في قاعدة البيانات'
        });
    }
});

// =========================
// REGISTER API
// =========================
app.post('/api/register', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.json({
            status: 'error',
            message: 'املأ جميع الحقول'
        });
    }

    try {
        const connection = await mysql.createConnection(dbConfig);

        const [result] = await connection.execute(
            'INSERT INTO users (email, password) VALUES (?, ?)',
            [email, password]
        );

        await connection.end();

        return res.json({
            status: 'success',
            message: 'تم إنشاء الحساب',
            id: result.insertId
        });

    } catch (err) {
        console.error(err);
        return res.json({
            status: 'error',
            message: 'خطأ في قاعدة البيانات'
        });
    }
});

// =========================
// LOGIN API
// =========================
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.json({
            status: 'error',
            message: 'الرجاء تعبئة البيانات'
        });
    }

    try {
        const connection = await mysql.createConnection(dbConfig);

        const [users] = await connection.execute(
            'SELECT * FROM users WHERE email = ? AND password = ?',
            [email, password]
        );

        if (users.length > 0) {
            await connection.end();

            return res.json({
                status: 'success',
                message: 'تم تسجيل الدخول'
            });
        } else {
            await connection.end();

            return res.json({
                status: 'error',
                message: 'بيانات غير صحيحة'
            });
        }

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            status: 'error',
            message: 'خطأ في السيرفر'
        });
    }
});

// =========================
// Start Server
// =========================
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`💾 MySQL Connected`);
});