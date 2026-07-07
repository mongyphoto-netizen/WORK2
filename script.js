// เปลี่ยน URL ด้านล่างนี้เป็น Web app URL ที่คุณได้จาก Google Apps Script
const GOOGLE_SCRIPT_URL = "YOUR_GOOGLE_SCRIPT_URL_HERE";

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('evaluationForm');
    const successMessage = document.getElementById('success-message');
    const btnNewForm = document.getElementById('btn-new-form');
    const kpiCheckboxes = document.querySelectorAll('input[name="kpi"]');
    const kpiError = document.getElementById('kpi-error');
    const btnSubmit = document.querySelector('.btn-submit');

    // Add focus effects to input groups
    const inputs = document.querySelectorAll('input[type="text"], textarea');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.closest('.input-group').style.transform = 'translateY(-2px)';
            input.closest('.input-group').style.transition = 'transform 0.3s ease';
        });
        input.addEventListener('blur', () => {
            input.closest('.input-group').style.transform = 'translateY(0)';
        });
    });

    // Custom validation for KPI checkboxes (at least one must be checked)
    function validateKPIs() {
        let isChecked = false;
        kpiCheckboxes.forEach(cb => {
            if (cb.checked) isChecked = true;
        });
        
        if (!isChecked) {
            kpiError.classList.add('visible');
            return false;
        } else {
            kpiError.classList.remove('visible');
            return true;
        }
    }

    kpiCheckboxes.forEach(cb => {
        cb.addEventListener('change', () => {
            kpiError.classList.remove('visible');
        });
    });

    // Handle form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!validateKPIs()) {
            // Scroll to the KPI section
            document.querySelector('input[name="kpi"]').closest('.input-group').scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        if (GOOGLE_SCRIPT_URL === "YOUR_GOOGLE_SCRIPT_URL_HERE") {
            alert("กรุณาใส่ Google Script URL ในไฟล์ script.js ก่อนทดสอบส่งข้อมูลครับ");
            return;
        }

        // Show loading state
        btnSubmit.classList.add('loading');
        
        // Gather form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Handle multiple checkboxes manually as Object.fromEntries only gets the last value
        data.kpi = Array.from(formData.getAll('kpi'));
        data.obstacles = Array.from(formData.getAll('obstacles'));
        data.activities = Array.from(formData.getAll('activities'));
        
        // Send data to Google Sheets
        fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            // Use text/plain to avoid CORS preflight issues with Google Apps Script
            headers: {
                'Content-Type': 'text/plain;charset=utf-8',
            },
            body: JSON.stringify(data)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(result => {
            console.log('Success:', result);
            btnSubmit.classList.remove('loading');
            form.style.display = 'none';
            successMessage.classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        })
        .catch(error => {
            console.error('Error:', error);
            btnSubmit.classList.remove('loading');
            alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง');
        });
    });

    // Handle "Submit new form" button
    btnNewForm.addEventListener('click', () => {
        form.reset();
        successMessage.classList.add('hidden');
        form.style.display = 'block';
        
        // Reset animations
        form.style.animation = 'none';
        form.offsetHeight; // Trigger reflow
        form.style.animation = 'fadeIn 1s ease-out forwards';
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});
