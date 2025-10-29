// ==========================================
// REPOSITIONFLOW SIMPLE - FRONTEND
// ==========================================

// Estado global
const state = {
    user: null,
    ws: null,
    tasks: []
};

// ==========================================
// INICIALIZAÇÃO
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    console.log('🔧 Inicializando aplicação...');

    // Verificar sessão salva
    const savedUser = sessionStorage.getItem('repositionflow_user');
    if (savedUser) {
        try {
            state.user = JSON.parse(savedUser);
            console.log('✅ Sessão recuperada:', state.user.role);
            showMainApp();
            connectWebSocket();
        } catch (error) {
            console.error('❌ Erro ao recuperar sessão:', error);
            sessionStorage.clear();
            showRoleSelection();
        }
    } else {
        showRoleSelection();
    }

    setupEventListeners();
}

// ==========================================
// EVENT LISTENERS
// ==========================================

function setupEventListeners() {
    // Role Form
    document.getElementById('roleForm')?.addEventListener('submit', handleRoleSubmit);

    // Logout
    document.getElementById('btnLogout')?.addEventListener('click', handleLogout);

    // Upload Form
    document.getElementById('uploadForm')?.addEventListener('submit', handleUpload);

    // File Input
    document.getElementById('fileInput')?.addEventListener('change', (e) => {
        const label = document.querySelector('.file-input-label');
        if (e.target.files.length > 0) {
            label.textContent = `📎 ${e.target.files[0].name}`;
        } else {
            label.textContent = '📎 Escolher arquivo...';
        }
    });
}

// ==========================================
// AUTENTICAÇÃO
// ==========================================

async function handleRoleSubmit(e) {
    e.preventDefault();

    const name = document.getElementById('userName').value.trim();
    const role = document.getElementById('userRole').value;

    if (!name || !role) {
        showToast('Preencha todos os campos', 'error');
        return;
    }

    state.user = { name, role };
    sessionStorage.setItem('repositionflow_user', JSON.stringify(state.user));

    showMainApp();
    connectWebSocket();
}

function handleLogout() {
    if (state.ws) {
        state.ws.close();
    }
    
    sessionStorage.clear();
    state.user = null;
    state.ws = null;
    state.tasks = [];

    hideElement('mainApp');
    showElement('roleSelectionScreen');
    
    // Reset form
    document.getElementById('roleForm').reset();
    
    showToast('Sessão encerrada', 'info');
}

// ==========================================
// WEBSOCKET
// ==========================================

function connectWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;

    console.log('🔌 Conectando WebSocket:', wsUrl);

    state.ws = new WebSocket(wsUrl);

    state.ws.onopen = () => {
        console.log('✅ WebSocket conectado');
        
        // Registrar usuário
        state.ws.send(JSON.stringify({
            type: 'register',
            name: state.user.name,
            role: state.user.role
        }));
    };

    state.ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            handleWebSocketMessage(data);
        } catch (error) {
            console.error('❌ Erro ao processar mensagem WebSocket:', error);
        }
    };

    state.ws.onclose = () => {
        console.log('🔌 WebSocket desconectado');
        // Tentar reconectar após 5 segundos
        setTimeout(() => {
            if (state.user) {
                console.log('🔄 Reconectando WebSocket...');
                connectWebSocket();
            }
        }, 5000);
    };

    state.ws.onerror = (error) => {
        console.error('❌ Erro WebSocket:', error);
    };
}

function handleWebSocketMessage(data) {
    console.log('📨 Mensagem recebida:', data.type);

    switch (data.type) {
        case 'registered':
            console.log('✅ Registrado no servidor');
            loadTasks();
            break;

        case 'pending_tasks':
            state.tasks = data.tasks;
            renderTasks();
            break;

        case 'new_task':
            if (state.user.role === 'separador') {
                showToast('🔔 Nova requisição recebida!', 'success');
                playNotificationSound();
                loadTasks();
            }
            break;

        case 'task_downloaded':
            if (state.user.role === 'atendente') {
                showToast(`✅ ${data.task.separator_name} baixou a planilha`, 'success');
                loadTasks();
            }
            break;

        case 'task_deleted':
            loadTasks();
            break;
    }
}

// ==========================================
// API CALLS
// ==========================================

async function loadTasks() {
    try {
        const response = await fetch('/api/tasks');
        const data = await response.json();
        state.tasks = data.tasks;
        renderTasks();
    } catch (error) {
        console.error('❌ Erro ao carregar tarefas:', error);
        showToast('Erro ao carregar requisições', 'error');
    }
}

async function handleUpload(e) {
    e.preventDefault();

    const fileInput = document.getElementById('fileInput');
    const storeName = document.getElementById('storeName').value.trim();
    const priority = document.getElementById('priority').value;

    if (!fileInput.files[0]) {
        showToast('Selecione um arquivo', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('file', fileInput.files[0]);
    formData.append('attendant_name', state.user.name);
    formData.append('store_name', storeName);
    formData.append('priority', priority);

    const btnSubmit = document.getElementById('btnSubmit');
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '⏳ Enviando...';

    try {
        const response = await fetch('/api/tasks', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            showToast('✅ Requisição enviada com sucesso!', 'success');
            document.getElementById('uploadForm').reset();
            document.querySelector('.file-input-label').textContent = '📎 Escolher arquivo...';
            loadTasks();
        } else {
            showToast(`❌ ${data.error}`, 'error');
        }
    } catch (error) {
        console.error('❌ Erro ao enviar:', error);
        showToast('Erro ao enviar requisição', 'error');
    } finally {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '📤 Enviar Requisição';
    }
}

async function downloadTask(taskId) {
    try {
        const separator_name = state.user.name;
        window.location.href = `/api/tasks/${taskId}/download?separator_name=${encodeURIComponent(separator_name)}`;
        
        // Atualizar lista após 2 segundos
        setTimeout(() => {
            loadTasks();
        }, 2000);
    } catch (error) {
        console.error('❌ Erro ao baixar:', error);
        showToast('Erro ao baixar planilha', 'error');
    }
}

async function deleteTask(taskId) {
    if (!confirm('Deseja realmente deletar esta requisição?')) {
        return;
    }

    try {
        const response = await fetch(`/api/tasks/${taskId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showToast('✅ Requisição deletada', 'success');
            loadTasks();
        } else {
            showToast('❌ Erro ao deletar', 'error');
        }
    } catch (error) {
        console.error('❌ Erro ao deletar:', error);
        showToast('Erro ao deletar requisição', 'error');
    }
}

// ==========================================
// RENDERIZAÇÃO
// ==========================================

function showMainApp() {
    hideElement('roleSelectionScreen');
    showElement('mainApp');

    // Mostrar view correta
    if (state.user.role === 'atendente') {
        showElement('atendenteView');
        hideElement('separadorView');
    } else if (state.user.role === 'separador') {
        hideElement('atendenteView');
        showElement('separadorView');
    }

    // Atualizar display do usuário
    const userDisplay = document.getElementById('userDisplay');
    const roleEmoji = state.user.role === 'atendente' ? '👤' : '📋';
    userDisplay.textContent = `${roleEmoji} ${state.user.name}`;
}

function showRoleSelection() {
    showElement('roleSelectionScreen');
    hideElement('mainApp');
}

function renderTasks() {
    if (state.user.role === 'atendente') {
        renderAtendenteTasks();
    } else if (state.user.role === 'separador') {
        renderSeparadorTasks();
    }
}

function renderAtendenteTasks() {
    const container = document.getElementById('atendenteTasksList');
    const myTasks = state.tasks.filter(t => t.attendant_name === state.user.name);

    if (myTasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📋</span>
                <p>Nenhuma requisição enviada ainda</p>
            </div>
        `;
        return;
    }

    container.innerHTML = myTasks.map(task => {
        const statusInfo = getStatusInfo(task.status);
        const priorityEmoji = getPriorityEmoji(task.priority);
        const date = new Date(task.createdAt).toLocaleString('pt-BR');

        return `
            <div class="task-card">
                <div class="task-header">
                    <div>
                        <h3>${task.store_name}</h3>
                        <p class="task-meta">
                            ${priorityEmoji} ${task.priority} • ${date}
                        </p>
                    </div>
                    <span class="badge badge-${statusInfo.color}">${statusInfo.text}</span>
                </div>
                <div class="task-body">
                    <div class="task-stats">
                        <span>📦 ${task.totalItems} itens</span>
                        <span>🔢 ${task.uniqueSkus} SKUs</span>
                        <span>📄 ${task.originalFilename}</span>
                    </div>
                    ${task.separator_name ? `
                        <p class="task-separator">👤 Separador: ${task.separator_name}</p>
                        <p class="task-meta">Baixado em: ${new Date(task.downloadedAt).toLocaleString('pt-BR')}</p>
                    ` : ''}
                </div>
                <div class="task-actions">
                    <button class="btn btn-sm btn-danger" onclick="deleteTask('${task.id}')">
                        🗑️ Deletar
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function renderSeparadorTasks() {
    const pendingContainer = document.getElementById('separadorTasksList');
    const downloadedContainer = document.getElementById('downloadedTasksList');

    const pendingTasks = state.tasks.filter(t => t.status === 'pendente');
    const downloadedTasks = state.tasks.filter(t => t.status === 'baixado');

    // Tarefas Pendentes
    if (pendingTasks.length === 0) {
        pendingContainer.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📭</span>
                <p>Nenhuma requisição pendente</p>
            </div>
        `;
    } else {
        pendingContainer.innerHTML = pendingTasks.map(task => {
            const priorityEmoji = getPriorityEmoji(task.priority);
            const date = new Date(task.createdAt).toLocaleString('pt-BR');

            return `
                <div class="task-card">
                    <div class="task-header">
                        <div>
                            <h3>${task.store_name}</h3>
                            <p class="task-meta">${priorityEmoji} ${task.priority}</p>
                        </div>
                        <span class="badge badge-warning">Pendente</span>
                    </div>
                    <div class="task-body">
                        <p class="task-meta">👤 Atendente: ${task.attendant_name}</p>
                        <p class="task-meta">📅 ${date}</p>
                        <div class="task-stats">
                            <span>📦 ${task.totalItems} itens</span>
                            <span>🔢 ${task.uniqueSkus} SKUs</span>
                        </div>
                        <p class="task-filename">📄 ${task.originalFilename}</p>
                    </div>
                    <div class="task-actions">
                        <button class="btn btn-primary btn-block" onclick="downloadTask('${task.id}')">
                            📥 Baixar Planilha
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Tarefas Baixadas
    if (downloadedTasks.length === 0) {
        downloadedContainer.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">✅</span>
                <p>Nenhuma requisição baixada ainda</p>
            </div>
        `;
    } else {
        downloadedContainer.innerHTML = downloadedTasks.map(task => {
            const date = new Date(task.downloadedAt).toLocaleString('pt-BR');

            return `
                <div class="task-card task-card-success">
                    <div class="task-header">
                        <div>
                            <h3>${task.store_name}</h3>
                            <p class="task-meta">👤 ${task.attendant_name}</p>
                        </div>
                        <span class="badge badge-success">✅ Baixado</span>
                    </div>
                    <div class="task-body">
                        <p class="task-meta">📅 Baixado em: ${date}</p>
                        <div class="task-stats">
                            <span>📦 ${task.totalItems} itens</span>
                            <span>🔢 ${task.uniqueSkus} SKUs</span>
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="btn btn-sm btn-secondary" onclick="downloadTask('${task.id}')">
                            📥 Baixar Novamente
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }
}

// ==========================================
// HELPERS
// ==========================================

function getStatusInfo(status) {
    const statusMap = {
        'pendente': { text: '⏳ Pendente', color: 'warning' },
        'baixado': { text: '✅ Baixado', color: 'success' }
    };
    return statusMap[status] || { text: status, color: 'secondary' };
}

function getPriorityEmoji(priority) {
    const map = {
        'baixa': '🟢',
        'media': '🟡',
        'alta': '🔴'
    };
    return map[priority] || '🟡';
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    toastMessage.textContent = message;
    toast.className = `toast toast-${type}`;
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 4000);
}

function playNotificationSound() {
    // Som de notificação simples
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

function showElement(id) {
    document.getElementById(id)?.classList.remove('hidden');
}

function hideElement(id) {
    document.getElementById(id)?.classList.add('hidden');
}
