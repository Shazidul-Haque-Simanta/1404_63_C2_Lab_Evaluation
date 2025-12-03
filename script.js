// --- DATA --------------------------------------------------------------
let employees = [
    {
        id: 1,
        name: "Md.Shazidul Haque",
        position: "Junior Developer",
        department: "IT",
        email: "haque22205101404@diu.edu.bd",
        salary: 20000
    },
    {
        id: 2,
        name: "Md. Hasanuzzaman Dipu",
        position: "Faculty Member",
        department: "IT",
        email: "dipu2646@gmail.com",
        salary: 170000
    },
    {
        id: 3,
        name: "Md. Maruf Hossen",
        position: "Junior Developer",
        department: "Finance",
        email: "maruf@toto-company.com",
        salary: 150000
    }
];

let reviews = [
    { id: 1, employeeId: 1, notes: "Great leadership and team coordination.", date: "2025-12-01" },
    { id: 2, employeeId: 1, notes: "Exceeded sales targets.", date: "2025-12-02" },
    { id: 3, employeeId: 1, notes: "Strong communication skills.", date: "2025-12-03" },
    { id: 4, employeeId: 2, notes: "Handles complex tasks efficiently.", date: "2025-12-02" },
    { id: 5, employeeId: 2, notes: "Mentors juniors effectively.", date: "2025-12-03" }
];

let nextEmployeeId = 4;
let nextReviewId = 6;

// for delete confirmation
let pendingDeleteId = null;

// --- HELPERS -----------------------------------------------------------
function formatCurrency(amount) {
    return "$" + amount.toLocaleString();
}

function formatDate(date) {
    // date is "YYYY-MM-DD" or Date
    const d = (date instanceof Date) ? date : new Date(date);
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const year = d.getFullYear();
    return `${month}/${day}/${year}`;
}

function getReviewCountForEmployee(empId) {
    return reviews.filter(r => r.employeeId === empId).length;
}

// TASK 2: Bonus function
function giveBonus(index) {
    if (index < 0 || index >= employees.length) return;
    
    const employee = employees[index];
    employee.salary += 1000;
    
    // Save to LocalStorage
    saveToLocalStorage();
    
    // Update dashboard
    renderDashboard();
    
    // Show confirmation alert
    alert(`Bonus added! New Salary: ${formatCurrency(employee.salary)}`);
}

// --- RENDERING ---------------------------------------------------------
function renderDashboard() {
    const totalEmployees = employees.length;
    const departments = new Set(employees.map(e => e.department));
    const payroll = employees.reduce((sum, e) => sum + Number(e.salary || 0), 0);
    const totalReviews = reviews.length;

    document.getElementById("statTotalEmployees").textContent = totalEmployees;
    document.getElementById("statDepartments").textContent = departments.size;
    document.getElementById("statPayroll").textContent = formatCurrency(payroll);
    document.getElementById("statReviews").textContent = totalReviews;
}

function renderEmployees() {
    const list = document.getElementById("employeeList");
    list.innerHTML = "";

    const search = document.getElementById("searchInput").value.toLowerCase();
    const filterDept = document.getElementById("departmentFilter").value;

    employees
        .filter(e => {
            if (filterDept && e.department !== filterDept) return false;
            if (!search) return true;
            const target = `${e.name} ${e.position} ${e.email}`.toLowerCase();
            return target.includes(search);
        })
        .forEach(e => {
            const card = document.createElement("div");
            card.className = "employee-card";

            // TASK 1: Add high earner star indicator
            const starIcon = e.salary > 100000 ? '<i class="fas fa-star" style="color:gold; margin-left: 6px;"></i>' : '';

            card.innerHTML = `
                <div class="employee-avatar">${e.name.charAt(0).toUpperCase()}</div>
                <div class="employee-dept-pill">${e.department}</div>
                <div class="employee-name">${e.name}${starIcon}</div>
                <div class="employee-meta">${e.position}</div>
                <div class="employee-email">${e.email}</div>
                <div class="employee-actions">
                    <div class="employee-actions-left">
                        <button class="small-btn small-view" data-view="${e.id}">View</button>
                        <button class="small-btn small-edit" data-edit="${e.id}">✏ Edit</button>
                        <button class="small-btn btn-success" data-bonus="${e.id}" title="Give Bonus"><i class="fas fa-dollar-sign"></i></button>
                    </div>
                    <button class="small-delete" title="Delete" data-delete="${e.id}">🗑</button>
                </div>
            `;

            list.appendChild(card);
        });
}

function renderReviews() {
    const container = document.getElementById("reviewList");
    container.innerHTML = "";

    if (reviews.length === 0) {
        container.innerHTML = "<p>No reviews yet.</p>";
        return;
    }

    reviews.slice().reverse().forEach(r => {
        const emp = employees.find(e => e.id === r.employeeId);
        if (!emp) return;

        const item = document.createElement("div");
        item.className = "review-item";
        item.innerHTML = `
            <div class="review-header">
                <span class="review-employee">${emp.name} (${emp.department})</span>
                <span class="review-date">${formatDate(r.date)}</span>
            </div>
            <div class="review-notes">${r.notes}</div>
        `;
        container.appendChild(item);
    });
}

function renderReports() {
    const body = document.getElementById("reportBody");
    body.innerHTML = "";

    employees.forEach(e => {
        const row = document.createElement("div");
        row.className = "report-row";

        const reviewCount = getReviewCountForEmployee(e.id);

        row.innerHTML = `
            <div class="report-row-title">${e.name} (${e.department})</div>
            <div class="report-row-sub">Salary: ${formatCurrency(Number(e.salary || 0))}</div>
            <div class="report-row-sub">Reviews: ${reviewCount}</div>
        `;
        body.appendChild(row);
    });

    document.getElementById("reportDate").textContent = formatDate(new Date());
}

function refreshAll() {
    renderDashboard();
    renderEmployees();
    renderReviews();
    renderReports();
    populateEmployeeSelectForReview();
}

// --- MODAL CONTROL -----------------------------------------------------
function openModal(id) {
    document.getElementById(id).classList.add("visible");
}

function closeModal(id) {
    document.getElementById(id).classList.remove("visible");
}

// --- EMPLOYEE FORM LOGIC ----------------------------------------------
function resetEmployeeForm() {
    document.getElementById("employeeId").value = "";
    document.getElementById("employeeName").value = "";
    document.getElementById("employeePosition").value = "";
    document.getElementById("employeeDepartment").value = "IT";
    document.getElementById("employeeEmail").value = "";
    document.getElementById("employeeSalary").value = "";
}

function populateEmployeeForm(emp) {
    document.getElementById("employeeId").value = emp.id;
    document.getElementById("employeeName").value = emp.name;
    document.getElementById("employeePosition").value = emp.position;
    document.getElementById("employeeDepartment").value = emp.department;
    document.getElementById("employeeEmail").value = emp.email;
    document.getElementById("employeeSalary").value = emp.salary;
}

function populateEmployeeSelectForReview() {
    const select = document.getElementById("reviewEmployee");
    select.innerHTML = "";

    employees.forEach(e => {
        const opt = document.createElement("option");
        opt.value = e.id;
        opt.textContent = e.name + " (" + e.department + ")";
        select.appendChild(opt);
    });
}

// --- CSV EXPORT --------------------------------------------------------
function exportCsv() {
    const header = ["Name", "Department", "Position", "Email", "Salary", "Reviews"];
    const rows = [header];

    employees.forEach(e => {
        rows.push([
            e.name,
            e.department,
            e.position,
            e.email,
            e.salary,
            getReviewCountForEmployee(e.id)
        ]);
    });

    const csvContent = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "hrm-report.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// --- LOCALSTORAGE FUNCTIONS ------------------------------------
function saveToLocalStorage() {
    localStorage.setItem('hrmProEmployees', JSON.stringify(employees));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('hrmProEmployees');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            // Validate that we have valid employee data with at least 3 employees (our defaults)
            if (Array.isArray(parsed) && parsed.length >= 3) {
                employees = parsed;
            } else {
                // Clear corrupted/incomplete data and use defaults
                localStorage.removeItem('hrmProEmployees');
            }
        } catch (e) {
            // If parsing fails, clear the corrupted data and keep default employees
            console.warn('Failed to parse saved employees:', e);
            localStorage.removeItem('hrmProEmployees');
        }
    }
}

// --- THEME (dark / light) --------------------------------------------
function saveThemeToLocalStorage(theme) {
    localStorage.setItem('hrmProTheme', theme);
}

function applyTheme(theme) {
    if (theme === 'light') {
        document.body.classList.add('light');
    } else {
        document.body.classList.remove('light');
    }

    const icon = document.querySelector('#themeToggle i');
    if (icon) {
        if (theme === 'light') {
            icon.className = 'fas fa-sun';
        } else {
            icon.className = 'fas fa-moon';
        }
    }
}

function loadThemeFromLocalStorage() {
    const saved = localStorage.getItem('hrmProTheme');
    if (saved) {
        applyTheme(saved);
        return saved;
    }

    // default: follow prefers-color-scheme if available
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    const defaultTheme = prefersLight ? 'light' : 'dark';
    applyTheme(defaultTheme);
    return defaultTheme;
}

function toggleTheme() {
    const isLight = document.body.classList.contains('light');
    const next = isLight ? 'dark' : 'light';
    applyTheme(next);
    saveThemeToLocalStorage(next);
}

// --- INITIAL WIRING ----------------------------------------------------
window.addEventListener("DOMContentLoaded", () => {
    // load persisted data and theme
    loadFromLocalStorage();
    loadThemeFromLocalStorage();
    // nav switching
    document.querySelectorAll(".nav-link").forEach(btn => {
        btn.addEventListener("click", () => {
            const target = btn.dataset.section;

            document.querySelectorAll(".page").forEach(sec => {
                sec.classList.toggle("visible", sec.id === target);
            });

            document.querySelectorAll(".nav-link").forEach(b => {
                b.classList.toggle("active", b === btn);
            });
        });
    });

    // search / filter
    document.getElementById("searchInput").addEventListener("input", renderEmployees);
    document.getElementById("departmentFilter").addEventListener("change", renderEmployees);

    // theme toggle
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', toggleTheme);
    }

    // open employee modal
    document.getElementById("btnOpenEmployeeModal").addEventListener("click", () => {
        resetEmployeeForm();
        document.getElementById("employeeModalTitle").textContent = "Add New Employee";
        openModal("employeeModal");
    });

    // close employee modal
    document.querySelector("[data-close-employee]").addEventListener("click", () => {
        closeModal("employeeModal");
    });

    // employee form submit
    document.getElementById("employeeForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const id = document.getElementById("employeeId").value;
        const payload = {
            name: document.getElementById("employeeName").value.trim(),
            position: document.getElementById("employeePosition").value.trim(),
            department: document.getElementById("employeeDepartment").value,
            email: document.getElementById("employeeEmail").value.trim(),
            salary: Number(document.getElementById("employeeSalary").value)
        };

        if (!payload.name) return;

        if (id) {
        
            const emp = employees.find(x => x.id === Number(id));
            if (emp) Object.assign(emp, payload);
        } else {
            // TASK 3: Check for duplicate email before creating new employee
            const emailExists = employees.some(e => e.email.toLowerCase() === payload.email.toLowerCase());
            if (emailExists) {
                alert("Error: This email is already registered!");
                return;
            }
            
            payload.id = nextEmployeeId++;
            employees.push(payload);
        }

        saveToLocalStorage();
        closeModal("employeeModal");
        refreshAll();
    });

  
    document.getElementById("employeeList").addEventListener("click", (e) => {
        const target = e.target;
        const viewId = target.dataset.view;
        const editId = target.dataset.edit;
        const deleteId = target.dataset.delete;
        
        // TASK 2: Handle bonus button
        const bonusId = target.dataset.bonus || target.closest('[data-bonus]')?.dataset.bonus;

        if (viewId) {
            const emp = employees.find(x => x.id === Number(viewId));
            if (emp) {
                alert(
                    `${emp.name}\n\nPosition: ${emp.position}\nDepartment: ${emp.department}\nEmail: ${emp.email}\nSalary: ${formatCurrency(emp.salary)}`
                );
            }
        }

        if (editId) {
            const emp = employees.find(x => x.id === Number(editId));
            if (emp) {
                populateEmployeeForm(emp);
                document.getElementById("employeeModalTitle").textContent = "Edit Employee";
                openModal("employeeModal");
            }
        }

        if (deleteId) {
            const emp = employees.find(x => x.id === Number(deleteId));
            if (emp) {
                pendingDeleteId = emp.id;
                document.getElementById("confirmText").textContent = `Remove ${emp.name}?`;
                openModal("confirmModal");
            }
        }

        if (bonusId) {
            const emp = employees.find(x => x.id === Number(bonusId));
            if (emp) {
                const empIndex = employees.findIndex(x => x.id === emp.id);
                giveBonus(empIndex);
            }
        }
    });

    document.getElementById("confirmOk").addEventListener("click", () => {
        if (pendingDeleteId != null) {
            employees = employees.filter(e => e.id !== pendingDeleteId);
            reviews = reviews.filter(r => r.employeeId !== pendingDeleteId);
            pendingDeleteId = null;
            saveToLocalStorage();
            refreshAll();
        }
        closeModal("confirmModal");
    });

    document.getElementById("confirmCancel").addEventListener("click", () => {
        pendingDeleteId = null;
        closeModal("confirmModal");
    });

    document.getElementById("btnOpenReviewModal").addEventListener("click", () => {
        populateEmployeeSelectForReview();
        document.getElementById("reviewNotes").value = "";
        openModal("reviewModal");
    });

    document.querySelector("[data-close-review]").addEventListener("click", () => {
        closeModal("reviewModal");
    });

    document.getElementById("reviewForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const empId = Number(document.getElementById("reviewEmployee").value);
        const notes = document.getElementById("reviewNotes").value.trim();
        if (!empId || !notes) return;

        reviews.push({
            id: nextReviewId++,
            employeeId: empId,
            notes,
            date: new Date().toISOString().slice(0, 10)
        });

        closeModal("reviewModal");
        refreshAll();
    });

    document.getElementById("btnExportCsv").addEventListener("click", exportCsv);
    document.getElementById("btnViewReport").addEventListener("click", () => {
     
        window.print();
    });

    
    ["employeeModal", "reviewModal", "confirmModal"].forEach(id => {
        document.getElementById(id).addEventListener("click", (e) => {
            if (e.target.id === id) {
                closeModal(id);
            }
        });
    });

    refreshAll();
});
