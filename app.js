document.addEventListener('DOMContentLoaded', () => {

    // --- 1. SIGNUP PAGE LOGIC ---
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Page refresh hone se roke
            
            // User ka data lay rahe hain
            const name = document.getElementById('signup-name').value;
            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-pass').value;
            
            // Data ko browser (Local Storage) mein save kar rahe hain
            localStorage.setItem('taskManagerUser', name);
            localStorage.setItem('taskManagerEmail', email);
            localStorage.setItem('taskManagerPassword', password);
            
            // Sign Up mukammal hone ke baad lazmi Login par bhej rahe hain
            alert("Account successfully ban gaya! Ab baraye meharbani Login karein.");
            window.location.href = 'login.html';
        });
    }

    // --- 2. LOGIN PAGE LOGIC ---
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Jo email aur password user ne abhi dala hai
            const enteredEmail = document.getElementById('login-email').value;
            const enteredPass = document.getElementById('login-pass').value;
            
            // Jo email aur password Signup ke waqt save hua tha
            const savedEmail = localStorage.getItem('taskManagerEmail');
            const savedPass = localStorage.getItem('taskManagerPassword');
            
            // Checking: Kya dono match karte hain?
            if (enteredEmail === savedEmail && enteredPass === savedPass) {
                // Match hone par Home Page (Dashboard) par bhejein
                window.location.href = 'home.html';
            } else {
                // Ghalti hone par Error dein
                alert("Email ya Password galat hai. Dobara koshish karein!");
            }
        });
    }

    // --- 3. HOME PAGE (DASHBOARD) LOGIC ---
    if (document.getElementById('home-task-list')) {
        
        // --- LOGOUT FUNCTION (Naya Add Kiya Hai) ---
        const logoutBtn = document.getElementById('home-logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                // User ko batao ke wo logout ho raha hai
                alert("Aap successfully Logout ho gaye hain!");
                // Wapas Login page par bhej do
                window.location.href = 'login.html';
            });
        }
        
        // Load User Name
        const userName = localStorage.getItem('taskManagerUser') || 'User';
        document.getElementById('home-user-name').innerText = `Hello, ${userName}`;

        // Dark Mode Logic
        const themeBtn = document.getElementById('home-theme-toggle');
        let isDark = localStorage.getItem('darkMode') === 'true';
        
        if (isDark) document.documentElement.setAttribute('data-theme', 'dark');
        
        themeBtn.addEventListener('click', () => {
            isDark = !isDark;
            if (isDark) {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('darkMode', 'true');
                themeBtn.innerText = '☀️ Light Mode';
            } else {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('darkMode', 'false');
                themeBtn.innerText = '🌙 Dark Mode';
            }
        });

        // Task Variables
        let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        let currentFilter = 'all';
        let searchQuery = '';

        // DOM Elements
        const taskForm = document.getElementById('home-task-form');
        const taskInput = document.getElementById('home-task-input');
        const taskPriority = document.getElementById('home-task-priority');
        const taskDate = document.getElementById('home-task-date');
        const taskList = document.getElementById('home-task-list');
        const emptyState = document.getElementById('home-empty-state');
        
        const searchInput = document.getElementById('home-search');
        const filterBtns = document.querySelectorAll('.home-filter-btn');

        // Add New Task
        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newTask = {
                id: Date.now(),
                text: taskInput.value,
                priority: taskPriority.value,
                date: taskDate.value,
                completed: false
            };
            tasks.push(newTask);
            saveAndRender();
            taskForm.reset();
        });

        // Render Tasks Function
        function renderTasks() {
            taskList.innerHTML = '';
            
            let filteredTasks = tasks.filter(task => {
                const matchesSearch = task.text.toLowerCase().includes(searchQuery.toLowerCase());
                const matchesFilter = 
                    currentFilter === 'all' ? true : 
                    currentFilter === 'completed' ? task.completed : 
                    !task.completed;
                return matchesSearch && matchesFilter;
            });

            if (filteredTasks.length === 0) {
                emptyState.style.display = 'block';
            } else {
                emptyState.style.display = 'none';
                filteredTasks.forEach(task => {
                    const li = document.createElement('li');
                    li.className = `home-task-item ${task.completed ? 'completed' : ''}`;
                    
                    li.innerHTML = `
                        <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${task.id})">
                        <div class="home-task-info">
                            <strong>${task.text} <span class="home-tag tag-${task.priority}">${task.priority}</span></strong>
                            <span>📅 Due: ${task.date}</span>
                        </div>
                        <button class="home-action-btn" onclick="editTask(${task.id})">✏️</button>
                        <button class="home-action-btn btn-delete" onclick="deleteTask(${task.id})">🗑️</button>
                    `;
                    taskList.appendChild(li);
                });
            }
            updateCounters();
        }

        // Global functions
        window.toggleTask = (id) => {
            const task = tasks.find(t => t.id === id);
            if(task) task.completed = !task.completed;
            saveAndRender();
        };

        window.deleteTask = (id) => {
            tasks = tasks.filter(t => t.id !== id);
            saveAndRender();
        };

        window.editTask = (id) => {
            const task = tasks.find(t => t.id === id);
            const newText = prompt("Edit Task:", task.text);
            if (newText !== null && newText.trim() !== '') {
                task.text = newText;
                saveAndRender();
            }
        };

        // Counters update
        function updateCounters() {
            document.getElementById('count-total').innerText = tasks.length;
            document.getElementById('count-completed').innerText = tasks.filter(t => t.completed).length;
            document.getElementById('count-pending').innerText = tasks.filter(t => !t.completed).length;
            document.getElementById('count-high').innerText = tasks.filter(t => t.priority === 'High' && !t.completed).length;
        }

        function saveAndRender() {
            localStorage.setItem('tasks', JSON.stringify(tasks));
            renderTasks();
        }

        // Search Listener
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            renderTasks();
        });

        // Filter Listeners
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.getAttribute('data-filter');
                renderTasks();
            });
        });

        // Initial Render
        renderTasks();
    }
});