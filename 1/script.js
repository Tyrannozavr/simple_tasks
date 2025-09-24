// Задание 1-2: Обработка формы регистрации
document.getElementById('registrationForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
    };
    
    // Сохранение в localStorage
    localStorage.setItem('userData', JSON.stringify(formData));
    
    // Показ сообщения
    const messageDiv = document.getElementById('registrationMessage');
    messageDiv.innerHTML = 'Данные сохранены в localStorage!';
    messageDiv.className = 'success';
    
    // Очистка формы
    this.reset();
});

// Загрузка данных из localStorage при загрузке страницы
window.addEventListener('load', function() {
    const savedData = localStorage.getItem('userData');
    if (savedData) {
        const userData = JSON.parse(savedData);
        document.getElementById('name').value = userData.name || '';
        document.getElementById('email').value = userData.email || '';
        document.getElementById('password').value = userData.password || '';
    }
});

// Задание 3: AJAX запрос к JSONPlaceholder
document.getElementById('loadPosts').addEventListener('click', async function() {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=5');
        const posts = await response.json();
        
        const container = document.getElementById('postsContainer');
        container.innerHTML = '';
        
        posts.forEach(post => {
            const postDiv = document.createElement('div');
            postDiv.className = 'post';
            postDiv.innerHTML = `
                <h3>${post.title}</h3>
                <p>${post.body}</p>
            `;
            container.appendChild(postDiv);
        });
    } catch (error) {
        console.error('Ошибка загрузки постов:', error);
    }
});

// Задание 4 + Проект: To-Do приложение
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

function renderTodos() {
    const todoList = document.getElementById('todoList');
    todoList.innerHTML = '';
    
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }
    
    filteredTodos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <div class="todo-content">
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} 
                       onchange="toggleTodo(${todo.id})">
                <span class="todo-text">${todo.text}</span>
            </div>
            <div class="todo-actions">
                <button class="edit-btn" onclick="editTodo(${todo.id})">Изменить</button>
                <button class="delete-btn" onclick="deleteTodo(${todo.id})">Удалить</button>
            </div>
        `;
        todoList.appendChild(li);
    });
}

function addTodo() {
    const input = document.getElementById('todoInput');
    const todoText = input.value.trim();
    
    if (todoText) {
        const newTodo = {
            id: Date.now(),
            text: todoText,
            completed: false
        };
        todos.push(newTodo);
        localStorage.setItem('todos', JSON.stringify(todos));
        input.value = '';
        renderTodos();
    }
}

function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    localStorage.setItem('todos', JSON.stringify(todos));
    renderTodos();
}

function toggleTodo(id) {
    const todo = todos.find(todo => todo.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        localStorage.setItem('todos', JSON.stringify(todos));
        renderTodos();
    }
}

function editTodo(id) {
    const todo = todos.find(todo => todo.id === id);
    if (todo) {
        const newText = prompt('Изменить задачу:', todo.text);
        if (newText !== null && newText.trim()) {
            todo.text = newText.trim();
            localStorage.setItem('todos', JSON.stringify(todos));
            renderTodos();
        }
    }
}

function setFilter(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
    renderTodos();
}

// Обработчики событий для To-Do
document.getElementById('addTodo').addEventListener('click', addTodo);
document.getElementById('todoInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') addTodo();
});

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        setFilter(this.dataset.filter);
    });
});

// Инициализация To-Do
renderTodos();
