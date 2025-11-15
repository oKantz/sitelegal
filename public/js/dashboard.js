let currentUser = null;
let casalInfo = null;

// Inicialização
document.addEventListener('DOMContentLoaded', async () => {
    await verificarAutenticacao();
    await carregarUsuario();
    await carregarPlanilhas();
});

// Verificar autenticação
async function verificarAutenticacao() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token || !user) {
        window.location.href = '/';
        return;
    }
    
    currentUser = JSON.parse(user);
}

// Carregar informações do usuário
async function carregarUsuario() {
    document.getElementById('userName').textContent = currentUser.nome;
}

// Modal functions
function mostrarCriarPlanilha() {
    document.getElementById('modalCriarPlanilha').classList.add('active');
}

function mostrarEntrarCodigo() {
    document.getElementById('modalEntrarCodigo').classList.add('active');
}

function fecharModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Fechar modal clicando fora
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// Gerar código do casal
async function gerarCodigo() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/casal/gerar-codigo', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ userId: currentUser.id })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            document.getElementById('codigoDisplay').textContent = data.codigo;
            document.getElementById('modalCodigoGerado').classList.add('active');
        } else {
            alert(data.error || 'Erro ao gerar código');
        }
    } catch (error) {
        alert('Erro de conexão');
    }
}

// Entrar com código do casal
document.getElementById('formEntrarCodigo').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const codigo = document.getElementById('codigoCasal').value.toUpperCase();
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/casal/usar-codigo', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ 
                codigo, 
                userId: currentUser.id 
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Casal vinculado com sucesso!');
            fecharModal('modalEntrarCodigo');
            // Recarregar informações do casal
        } else {
            alert(data.error || 'Erro ao usar código');
        }
    } catch (error) {
        alert('Erro de conexão');
    }
});

// Criar planilha
document.getElementById('formCriarPlanilha').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const nome = document.getElementById('nomePlanilha').value;
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/planilhas/criar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ 
                casal_id: 1, // Temporário - precisa do sistema de casal
                nome 
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Planilha criada com sucesso!');
            fecharModal('modalCriarPlanilha');
            carregarPlanilhas();
        } else {
            alert(data.error || 'Erro ao criar planilha');
        }
    } catch (error) {
        alert('Erro de conexão');
    }
});

// Carregar planilhas
async function carregarPlanilhas() {
    // Simulação - substituir por API real
    const planilhas = [
        { id: 1, nome: 'Orçamento Familiar', created_at: '2024-01-15' },
        { id: 2, nome: 'Férias 2024', created_at: '2024-01-10' }
    ];
    
    const container = document.getElementById('planilhasList');
    container.innerHTML = '';
    
    planilhas.forEach(planilha => {
        const card = document.createElement('div');
        card.className = 'planilha-card';
        card.innerHTML = `
            <h3>${planilha.nome}</h3>
            <p>Criada em: ${new Date(planilha.created_at).toLocaleDateString('pt-BR')}</p>
            <div class="planilha-actions">
                <button onclick="abrirPlanilha(${planilha.id})" class="btn-primary">Abrir</button>
                <button onclick="excluirPlanilha(${planilha.id})" class="btn-danger">Excluir</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function abrirPlanilha(id) {
    window.location.href = `/planilha/${id}`;
}

function excluirPlanilha(id) {
    if (confirm('Tem certeza que deseja excluir esta planilha?')) {

        alert('Planilha excluída!');
        carregarPlanilhas();
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}