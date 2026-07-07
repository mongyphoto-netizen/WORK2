const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname))); // Serve static files

// Explicit route for homepage
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Initialize SQLite database
const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'), (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        // Create table if it doesn't exist
        db.run(`CREATE TABLE IF NOT EXISTS assessments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            group_type TEXT,
            area TEXT,
            agency TEXT,
            regular_check TEXT,
            kpi TEXT,
            current_situation TEXT,
            problems TEXT,
            causes TEXT,
            obstacles TEXT,
            activities TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error('Error creating table', err.message);
            }
        });
    }
});

// API endpoint to save an assessment
app.post('/api/assessments', (req, res) => {
    const data = req.body;
    
    // Convert arrays to comma-separated strings for database storage
    const kpi = data.kpi ? (Array.isArray(data.kpi) ? data.kpi.join(', ') : data.kpi) : '';
    const obstacles = data.obstacles ? (Array.isArray(data.obstacles) ? data.obstacles.join(', ') : data.obstacles) : '';
    const activities = data.activities ? (Array.isArray(data.activities) ? data.activities.join(', ') : data.activities) : '';
    
    const sql = `INSERT INTO assessments (
        group_type, area, agency, regular_check, kpi, 
        current_situation, problems, causes, obstacles, activities
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    const params = [
        data.group_type,
        data.area,
        data.agency,
        data.regular_check,
        kpi,
        data.current_situation,
        data.problems,
        data.causes,
        obstacles,
        activities
    ];
    
    db.run(sql, params, function(err) {
        if (err) {
            console.error('Error inserting data:', err.message);
            res.status(500).json({ error: err.message });
            return;
        }
        res.status(201).json({ 
            message: 'Assessment saved successfully',
            id: this.lastID 
        });
    });
});

// API endpoint to get all assessments (for viewing later)
app.get('/api/assessments', (req, res) => {
    const sql = "SELECT * FROM assessments ORDER BY created_at DESC";
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log(`Database saved at: ${path.join(__dirname, 'database.sqlite')}`);
});
