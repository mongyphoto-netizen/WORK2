// เปลี่ยน URL ด้านล่างนี้เป็น Web app URL ที่คุณได้จาก Google Apps Script (เหมือนกับใน script.js)
const GOOGLE_SCRIPT_URL = "YOUR_GOOGLE_SCRIPT_URL_HERE";

document.addEventListener('DOMContentLoaded', () => {
    // If URL is not set, hide loading and show error
    if (GOOGLE_SCRIPT_URL === "YOUR_GOOGLE_SCRIPT_URL_HERE") {
        document.getElementById('loading').innerHTML = `
            <div style="text-align:center;">
                <h2 style="color:var(--danger)">⚠️ ยังไม่ได้ตั้งค่าฐานข้อมูล</h2>
                <p>กรุณานำ Web App URL จาก Google Sheets มาใส่ในไฟล์ dashboard.js</p>
                <a href="index.html" class="btn-outline" style="margin-top:1rem; display:inline-block; text-decoration:none;">กลับไปหน้าฟอร์ม</a>
            </div>
        `;
        return;
    }

    // Fetch data from Google Sheets API
    fetch(GOOGLE_SCRIPT_URL)
        .then(response => response.json())
        .then(data => {
            document.getElementById('loading').style.opacity = '0';
            setTimeout(() => {
                document.getElementById('loading').style.display = 'none';
            }, 500);
            
            processAndRenderCharts(data);
            renderTable(data);
        })
        .catch(error => {
            console.error('Error fetching data:', error);
            document.getElementById('loading').innerHTML = `
                <div style="text-align:center;">
                    <h2 style="color:var(--danger)">⚠️ เกิดข้อผิดพลาด</h2>
                    <p>ไม่สามารถดึงข้อมูลจากฐานข้อมูลได้ (ตรวจสอบว่ากด Deploy แบบ Anyone แล้วหรือไม่)</p>
                </div>
            `;
        });
});

function processAndRenderCharts(data) {
    if (!data || data.length === 0) return;

    // 1. Process Regular Check Data
    const regularCheckCounts = {
        'yes': 0,
        'irregular': 0,
        'no': 0
    };

    // 2. Process Activities Data
    const activityCounts = {
        'test_kit': 0,
        'training': 0,
        'reporting': 0,
        'other': 0
    };

    data.forEach(item => {
        // Count regular check
        if (item["Regular Check"]) {
            regularCheckCounts[item["Regular Check"]]++;
        }

        // Count activities
        if (item["Activities"]) {
            const activities = item["Activities"].split(',').map(a => a.trim());
            activities.forEach(act => {
                if (activityCounts[act] !== undefined) {
                    activityCounts[act]++;
                }
            });
        }
    });

    // Render Regular Check Pie Chart
    const ctxPie = document.getElementById('regularCheckChart').getContext('2d');
    new Chart(ctxPie, {
        type: 'pie',
        data: {
            labels: ['ตรวจสม่ำเสมอ', 'ตรวจแต่ไม่สม่ำเสมอ', 'ไม่มีการตรวจเลย'],
            datasets: [{
                data: [regularCheckCounts['yes'], regularCheckCounts['irregular'], regularCheckCounts['no']],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)', // Green
                    'rgba(245, 158, 11, 0.8)', // Amber
                    'rgba(239, 68, 68, 0.8)'   // Red
                ],
                borderColor: 'rgba(30, 41, 59, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#f8fafc', font: { family: 'Prompt' } }
                }
            }
        }
    });

    // Render Activities Bar Chart
    const ctxBar = document.getElementById('activitiesChart').getContext('2d');
    new Chart(ctxBar, {
        type: 'bar',
        data: {
            labels: ['ชุดตรวจเบื้องต้น', 'อบรมผู้ดูแล', 'ระบบรายงานผล', 'อื่นๆ'],
            datasets: [{
                label: 'จำนวนพื้นที่ที่ต้องการ',
                data: [activityCounts['test_kit'], activityCounts['training'], activityCounts['reporting'], activityCounts['other']],
                backgroundColor: 'rgba(56, 189, 248, 0.8)',
                borderColor: 'rgba(14, 165, 233, 1)',
                borderWidth: 1,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#cbd5e1', stepSize: 1 },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                x: {
                    ticks: { color: '#cbd5e1', font: { family: 'Prompt' } },
                    grid: { display: false }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function renderTable(data) {
    const tbody = document.querySelector('#riskTable tbody');
    tbody.innerHTML = '';
    
    if (!data || data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">ยังไม่มีข้อมูลในระบบ</td></tr>';
        return;
    }

    // Sort to put irregular and no check at the top (High risk)
    const sortedData = [...data].sort((a, b) => {
        const riskA = a["Regular Check"] === 'no' ? 2 : (a["Regular Check"] === 'irregular' ? 1 : 0);
        const riskB = b["Regular Check"] === 'no' ? 2 : (b["Regular Check"] === 'irregular' ? 1 : 0);
        return riskB - riskA;
    });

    sortedData.forEach(item => {
        const tr = document.createElement('tr');
        
        let checkStatus = '';
        if (item["Regular Check"] === 'yes') checkStatus = '<span class="badge" style="background:rgba(16,185,129,0.2);color:#10b981;border-color:rgba(16,185,129,0.3)">มีการตรวจ</span>';
        else if (item["Regular Check"] === 'irregular') checkStatus = '<span class="badge" style="background:rgba(245,158,11,0.2);color:#f59e0b;border-color:rgba(245,158,11,0.3)">ไม่สม่ำเสมอ</span>';
        else if (item["Regular Check"] === 'no') checkStatus = '<span class="badge" style="background:rgba(239,68,68,0.2);color:#ef4444;border-color:rgba(239,68,68,0.3)">ไม่มีการตรวจ</span>';

        const groupTypes = {
            '1': 'กปภ.',
            '2': 'ท้องถิ่น',
            '3': 'ผิวดิน',
            '4': 'บาดาล',
            '5': 'ภูเขา/ไม่มีระบบ'
        };
        const gType = groupTypes[item["Group Type"]] || '-';

        tr.innerHTML = `
            <td><strong>${item["Area"] || '-'}</strong></td>
            <td><span class="badge">${gType}</span></td>
            <td>${item["Agency"] || '-'}</td>
            <td><div style="max-width:250px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${item["Problems"]}">${item["Problems"] || '-'}</div></td>
            <td>${checkStatus}</td>
        `;
        tbody.appendChild(tr);
    });
}
