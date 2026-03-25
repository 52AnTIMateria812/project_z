const API_URL = 'http://127.0.0.1:8000';

// Логика навигации
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        const targetId = item.getAttribute('data-target');
        document.querySelectorAll('.view-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(targetId).classList.add('active');

        // Обновление заголовков в зависимости от экрана
        const titleMap = {
            'dashboard-view': ['Обзор показателей', "С возвращением, вот что происходит сегодня."],
            'groups-view': ['Управление группами', 'Управление группами и курсами.'],
            'users-view': ['Справочник пользователей', 'Управление студентами и преподавателями.'],
            'attendance-view': ['Отметить посещаемость', 'Ежедневный учет присутствия для ваших групп.'],
            'reports-view': ['Отчеты по посещаемости', 'Автоматические расчеты и статистика.']
        };
        document.getElementById('page-title').innerText = titleMap[targetId][0];
        document.getElementById('page-subtitle').innerText = titleMap[targetId][1];

        // Запуск обновления данных при переходе
        if(targetId === 'dashboard-view') fetchDashboardStats();
        if(targetId === 'groups-view') fetchGroups();
        if(targetId === 'users-view') { fetchGroupsForSelect(); fetchUsers(); }
        if(targetId === 'attendance-view') { fetchGroupsForSelect(); setDefaultDate(); }
        if(targetId === 'reports-view') { fetchGroupsForSelect(); fetchReports(); }
    });
});

// Логика модальных окон
const groupModal = document.getElementById('group-modal');
const userModal = document.getElementById('user-modal');

document.getElementById('btn-add-group').onclick = () => groupModal.style.display = "block";
document.getElementById('btn-add-user').onclick = () => userModal.style.display = "block";

document.querySelectorAll('.close-modal').forEach(span => {
    span.onclick = function() {
        groupModal.style.display = "none";
        userModal.style.display = "none";
    }
});

window.onclick = function(event) {
    if (event.target == groupModal) groupModal.style.display = "none";
    if (event.target == userModal) userModal.style.display = "none";
}

// Запросы к API
async function fetchDashboardStats() {
    try {
        const usersRes = await fetch(`${API_URL}/users/`);
        const users = await usersRes.json();
        
        const groupsRes = await fetch(`${API_URL}/groups/`);
        const groups = await groupsRes.json();

        document.getElementById('stat-students').innerText = users.filter(u => u.role === 'student').length;
        document.getElementById('stat-groups').innerText = groups.length;
    } catch(err) {
        console.error("Ошибка Dashboard:", err);
    }
}

async function fetchGroupsForSelect() {
    try {
        const res = await fetch(`${API_URL}/groups/`);
        const groups = await res.json();
        
        const populateSelect = (id) => {
            const select = document.getElementById(id);
            if(!select) return;
            // Оставляем первый вариант (placeholder)
            let inner = select.options[0].outerHTML;
            groups.forEach(g => {
                inner += `<option value="${g.id}">${g.name}</option>`;
            });
            select.innerHTML = inner;
        };
        
        populateSelect('user-group-input');
        populateSelect('attendance-group-select');
        populateSelect('report-group-select');
    } catch(err) { console.error(err); }
}

async function fetchGroups() {
    try {
        const res = await fetch(`${API_URL}/groups/`);
        const groups = await res.json();
        const container = document.getElementById('groups-list');
        container.innerHTML = '';
        
        if(groups.length === 0) {
            container.innerHTML = `<p class="text-muted">Группы не найдены. Создайте их выше!</p>`;
            return;
        }

        groups.forEach(g => {
            container.innerHTML += `
                <div class="group-card glass-panel dark-glass">
                    <i class="fa-solid fa-users-rectangle"></i>
                    <h3>${g.name}</h3>
                    <p class="text-muted mt-2">ID: ${g.id}</p>
                </div>
            `;
        });
    } catch(err) { console.error(err); }
}

async function fetchUsers() {
    try {
        const role = document.getElementById('user-role-filter').value;
        const res = await fetch(`${API_URL}/users/${role ? '?role='+role : ''}`);
        const users = await res.json();
        const tbody = document.getElementById('users-table-body');
        tbody.innerHTML = '';
        
        users.forEach(u => {
            let roleBadge = u.role === 'teacher' 
                ? '<span class="badge badge-success">Преподаватель</span>' 
                : '<span class="badge badge-warning">Студент</span>';
            tbody.innerHTML += `
                <tr>
                    <td>#${u.id}</td>
                    <td><b>${u.name}</b></td>
                    <td>${roleBadge}</td>
                    <td>${u.group_id ? `Группа ${u.group_id}` : '-'}</td>
                </tr>
            `;
        });
    } catch(err) { console.error(err); }
}

document.getElementById('user-role-filter').onchange = fetchUsers;

// Отправка форм
document.getElementById('submit-group').onclick = async () => {
    const name = document.getElementById('group-name-input').value;
    if(!name) return alert("Пожалуйста, введите название группы");
    
    await fetch(`${API_URL}/groups/`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name})
    });
    groupModal.style.display = "none";
    document.getElementById('group-name-input').value = '';
    fetchGroups();
};

document.getElementById('submit-user').onclick = async () => {
    const name = document.getElementById('user-name-input').value;
    const role = document.getElementById('user-role-input').value;
    const group_id = document.getElementById('user-group-input').value || null;
    
    if(!name) return alert("Пожалуйста, введите полное имя");
    
    const payload = { name, role };
    if(group_id && role === 'student') payload.group_id = parseInt(group_id);
    
    await fetch(`${API_URL}/users/`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload)
    });
    userModal.style.display = "none";
    document.getElementById('user-name-input').value = '';
    fetchUsers();
};

// Логика посещаемости
function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('attendance-date').value = today;
}

document.getElementById('btn-load-attendance').onclick = async () => {
    const groupId = document.getElementById('attendance-group-select').value;
    const date = document.getElementById('attendance-date').value;
    
    if(!groupId || !date) return alert("Пожалуйста, выберите группу и дату");
    
    try {
        // Получаем студентов для группы
        const usersRes = await fetch(`${API_URL}/users/?group_id=${groupId}&role=student`);
        const students = await usersRes.json();
        
        // Получаем существующие отметки для группы на эту дату
        const historyRes = await fetch(`${API_URL}/attendance/history?group_id=${groupId}&date=${date}`);
        const history = await historyRes.json();
        
        const attendanceMap = {};
        history.forEach(h => { attendanceMap[h.student_id] = h.is_present; });

        const roster = document.getElementById('attendance-roster');
        roster.innerHTML = '';
        
        if(students.length === 0) {
            roster.innerHTML = '<p class="text-muted">В этой группе пока нет студентов.</p>';
            return;
        }

        students.forEach(student => {
            const isPresent = attendanceMap[student.id] === undefined ? false : attendanceMap[student.id];
            
            roster.innerHTML += `
                <div class="attendance-row">
                    <div>
                        <h4>${student.name}</h4>
                        <p class="text-muted">ID: ${student.id}</p>
                    </div>
                    <label class="switch">
                        <input type="checkbox" onchange="markAttendance(${student.id}, '${date}', this.checked)" ${isPresent ? 'checked' : ''}>
                        <span class="slider"></span>
                    </label>
                </div>
            `;
        });
    } catch(err) { console.error(err); }
};

window.markAttendance = async function(studentId, date, isPresent) {
    try {
        await fetch(`${API_URL}/attendance/`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                student_id: studentId,
                date: date,
                is_present: isPresent
            })
        });
    } catch(err) { console.error("Ошибка сохранения отметки", err); }
};

// Отчеты
document.getElementById('btn-generate-report').onclick = fetchReports;

async function fetchReports() {
    const groupId = document.getElementById('report-group-select').value;
    try {
        const url = groupId ? `${API_URL}/attendance/report?group_id=${groupId}` : `${API_URL}/attendance/report`;
        const res = await fetch(url);
        const reports = await res.json();
        
        const tbody = document.getElementById('reports-table-body');
        tbody.innerHTML = '';
        
        if(reports.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center" class="text-muted">Данные для отчета не найдены.</td></tr>`;
            return;
        }
        
        reports.forEach(r => {
            let badgeClass = "badge-success";
            let status = "Отлично";
            if (r.attendance_percentage < 75) { badgeClass = "badge-danger"; status = "Критично"; }
            else if (r.attendance_percentage < 90) { badgeClass = "badge-warning"; status = "Внимание"; }
            
            tbody.innerHTML += `
                <tr>
                    <td><b>${r.student_name}</b> <br><small class="text-muted">ID: ${r.student_id}</small></td>
                    <td>${r.total_classes}</td>
                    <td>${r.attended_classes}</td>
                    <td><strong>${r.attendance_percentage}%</strong></td>
                    <td><span class="badge ${badgeClass}">${status}</span></td>
                </tr>
            `;
        });
    } catch(err) { console.error(err); }
}

// Первоначальный вызов
fetchDashboardStats();
