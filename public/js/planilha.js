let currentUser = null;
let currentPlanilhaId = null;
let salarios = [];
let metas = [];

// Inicialização
document.addEventListener('DOMContentLoaded', async () => {
    await verificarAutenticacao();
    await carregarParametrosURL();
    await carregarUsuario();
    await carregarDadosPlanilha();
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

// Carregar parâmetros da URL
async function carregarParametrosURL() {
    const path = window.location.pathname.split('/');
    currentPlanilhaId = path[path.length - 1];
    
    if (!currentPlanilhaId || isNaN(currentPlanilhaId)) {
        alert('Planilha não encontrada');
        voltarDashboard();
        return;
    }
}

// Carregar informações do usuário
async function carregarUsuario() {
    document.getElementById('userName').textContent = currentUser.nome;
}

// Carregar dados da planilha
async function carregarDadosPlanilha() {
    await carregarSalarios();
    await carregarMetas();
    atualizarResumo();
}

// Carregar salários
async function carregarSalarios() {
    try {
        // Simulação - substituir por API real
        salarios = [
            {
                id: 1,
                user_id: 1,
                user_nome: 'João',
                mes_ano: '2024-01',
                salario: 3500.00,
                guardado: 700.00
            },
            {
                id: 2,
                user_id: 2,
                user_nome: 'Maria',
                mes_ano: '2024-01',
                salario: 4200.00,
                guardado: 840.00
            },
            {
                id: 3,
                user_id: 1,
                user_nome: 'João',
                mes_ano: '2023-12',
                salario: 3500.00,
                guardado: 500.00
            }
        ];
        
        atualizarListaSalarios();
        atualizarFiltroMeses();
    } catch (error) {
        console.error('Erro ao carregar salários:', error);
        alert('Erro ao carregar salários');
    }
}

// Carregar metas
async function carregarMetas() {
    try {
        // Simulação - substituir por API real
        metas = [
            {
                id: 1,
                nome: 'Geladeira Nova',
                valor: 2500.00,
                observacoes: 'Modelo Samsung French Door com dispensador de água e gelo\nLink: https://exemplo.com/produto',
                created_at: '2024-01-10'
            },
            {
                id: 2,
                nome: 'Viagem para Praia',
                valor: 1800.00,
                observacoes: 'Hotel + passagens para Maceió em julho',
                created_at: '2024-01-05'
            }
        ];
        
        atualizarListaMetas();
    } catch (error) {
        console.error('Erro ao carregar metas:', error);
        alert('Erro ao carregar metas');
    }
}

// Atualizar lista de salários
function atualizarListaSalarios() {
    const container = document.getElementById('salariosList');
    const filtroMes = document.getElementById('filtroMes').value;
    
    let salariosFiltrados = salarios;
    if (filtroMes) {
        salariosFiltrados = salarios.filter(s => s.mes_ano === filtroMes);
    }
    
    container.innerHTML = '';
    
    if (salariosFiltrados.length === 0) {
        container.innerHTML = '<p class="sem-dados">Nenhum salário registrado ainda.</p>';
        return;
    }
    
    // Agrupar por mês
    const salariosPorMes = {};
    salariosFiltrados.forEach(salario => {
        if (!salariosPorMes[salario.mes_ano]) {
            salariosPorMes[salario.mes_ano] = [];
        }
        salariosPorMes[salario.mes_ano].push(salario);
    });
    
    Object.keys(salariosPorMes).forEach(mesAno => {
        const salariosMes = salariosPorMes[mesAno];
        const card = document.createElement('div');
        card.className = 'salario-card';
        
        const mesFormatado = formatarMesAno(mesAno);
        const totalSalario = salariosMes.reduce((sum, s) => sum + s.salario, 0);
        const totalGuardado = salariosMes.reduce((sum, s) => sum + s.guardado, 0);
        
        card.innerHTML = `
            <div class="salario-header">
                <div class="salario-mes">${mesFormatado}</div>
            </div>
            
            ${salariosMes.map(salario => `
                <div style="margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid #eee;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span class="salario-usuario">${salario.user_nome}</span>
                    </div>
                    <div class="salario-valores">
                        <div class="valor-item recebido">
                            <div class="label">Recebido</div>
                            <div class="valor">R$ ${salario.salario.toFixed(2)}</div>
                        </div>
                        <div class="valor-item guardado">
                            <div class="label">Guardado</div>
                            <div class="valor">R$ ${salario.guardado.toFixed(2)}</div>
                        </div>
                    </div>
                </div>
            `).join('')}
            
            <div style="background: #667eea; color: white; padding: 12px; border-radius: 8px; margin-top: 10px;">
                <div style="display: flex; justify-content: space-between;">
                    <strong>Total do Casal:</strong>
                    <strong>R$ ${totalSalario.toFixed(2)}</strong>
                </div>
                <div style="display: flex; justify-content: space-between; margin-top: 5px;">
                    <strong>Total Guardado:</strong>
                    <strong>R$ ${totalGuardado.toFixed(2)}</strong>
                </div>
            </div>
        `;
        
        container.appendChild(card);
    });
}

// Atualizar lista de metas
function atualizarListaMetas() {
    const container = document.getElementById('metasList');
    container.innerHTML = '';
    
    if (metas.length === 0) {
        container.innerHTML = '<p class="sem-dados">Nenhuma meta cadastrada ainda.</p>';
        return;
    }
    
    const totalGuardado = salarios.reduce((sum, s) => sum + s.guardado, 0);
    
    metas.forEach(meta => {
        const card = document.createElement('div');
        card.className = 'meta-card';
        
        const progresso = Math.min((totalGuardado / meta.valor) * 100, 100);
        
        card.innerHTML = `
            <div class="meta-header">
                <h3 class="meta-nome">${meta.nome}</h3>
                <div class="meta-acoes">
                    <button onclick="verDetalhesMeta(${meta.id})" class="btn-icon" title="Ver detalhes">
                        👁️
                    </button>
                    <button onclick="editarMeta(${meta.id})" class="btn-icon" title="Editar">
                        ✏️
                    </button>
                    <button onclick="excluirMeta(${meta.id})" class="btn-icon" title="Excluir">
                        🗑️
                    </button>
                </div>
            </div>
            
            <div class="meta-valor">R$ ${meta.valor.toFixed(2)}</div>
            
            ${meta.observacoes ? `
                <div class="meta-observacoes">
                    ${meta.observacoes.substring(0, 100)}${meta.observacoes.length > 100 ? '...' : ''}
                </div>
            ` : ''}
            
            <div class="progresso-container">
                <div class="progresso-label">
                    <span>Progresso</span>
                    <span>${progresso.toFixed(1)}%</span>
                </div>
                <div class="progresso-bar">
                    <div class="progresso-fill" style="width: ${progresso}%"></div>
                </div>
            </div>
            
            <div class="meta-data">
                Criada em ${new Date(meta.created_at).toLocaleDateString('pt-BR')}
            </div>
        `;
        
        container.appendChild(card);
    });
}

// Atualizar resumo financeiro
function atualizarResumo() {
    const totalGuardado = salarios.reduce((sum, s) => sum + s.guardado, 0);
    const totalMetas = metas.reduce((sum, m) => sum + m.valor, 0);
    const progresso = totalMetas > 0 ? (totalGuardado / totalMetas) * 100 : 0;
    
    document.getElementById('totalGuardado').textContent = `R$ ${totalGuardado.toFixed(2)}`;
    document.getElementById('totalMetas').textContent = `R$ ${totalMetas.toFixed(2)}`;
    document.getElementById('progresso').textContent = `${progresso.toFixed(1)}%`;
}

// Atualizar filtro de meses
function atualizarFiltroMeses() {
    const select = document.getElementById('filtroMes');
    const mesesUnicos = [...new Set(salarios.map(s => s.mes_ano))].sort().reverse();
    
    // Manter o option padrão e adicionar meses
    const optionsExistentes = select.querySelectorAll('option');
    const optionPadrao = optionsExistentes[0];
    select.innerHTML = '';
    select.appendChild(optionPadrao);
    
    mesesUnicos.forEach(mes => {
        const option = document.createElement('option');
        option.value = mes;
        option.textContent = formatarMesAno(mes);
        select.appendChild(option);
    });
}

// Formatadores
function formatarMesAno(mesAno) {
    const [ano, mes] = mesAno.split('-');
    const data = new Date(ano, mes - 1);
    return data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

// Modal functions
function mostrarAdicionarSalario() {
    document.getElementById('modalSalario').classList.add('active');
    // Definir mês atual como padrão
    const hoje = new Date();
    const mesAno = hoje.toISOString().substring(0, 7);
    document.getElementById('mesAno').value = mesAno;
}

function mostrarAdicionarMeta() {
    document.getElementById('modalMeta').classList.add('active');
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

// Adicionar salário
document.getElementById('formSalario').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const mesAno = document.getElementById('mesAno').value;
    const salarioValor = parseFloat(document.getElementById('salarioValor').value);
    const valorGuardado = parseFloat(document.getElementById('valorGuardado').value);
    
    if (valorGuardado > salarioValor) {
        alert('O valor guardado não pode ser maior que o salário recebido');
        return;
    }
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/planilhas/salario', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                planilha_id: currentPlanilhaId,
                user_id: currentUser.id,
                mes_ano: mesAno,
                salario: salarioValor,
                guardado: valorGuardado
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Salário registrado com sucesso!');
            fecharModal('modalSalario');
            document.getElementById('formSalario').reset();
            await carregarSalarios();
            atualizarResumo();
        } else {
            alert(data.error || 'Erro ao registrar salário');
        }
    } catch (error) {
        alert('Erro de conexão');
    }
});

// Adicionar meta - VERSÃO CORRIGIDA
document.getElementById('formMeta').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const nome = document.getElementById('nomeMeta').value.trim();
    const valor = parseFloat(document.getElementById('valorMeta').value);
    const observacoes = document.getElementById('observacoesMeta').value.trim();
    
    // Validações
    if (!nome) {
        alert('Por favor, digite um nome para a meta');
        return;
    }
    
    if (!valor || valor <= 0) {
        alert('Por favor, digite um valor válido para a meta');
        return;
    }
    
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Sessão expirada. Faça login novamente.');
            window.location.href = '/';
            return;
        }
        
        const response = await fetch('/api/planilhas/meta', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                planilha_id: currentPlanilhaId,
                nome,
                valor,
                observacoes: observacoes || ''
            })
        });
        
        // Verificar se a resposta é JSON
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            
            if (response.ok) {
                alert('Meta criada com sucesso!');
                fecharModal('modalMeta');
                document.getElementById('formMeta').reset();
                await carregarMetas();
                atualizarResumo();
            } else {
                alert(data.error || 'Erro ao criar meta');
            }
        } else {
            throw new Error('Resposta do servidor não é JSON');
        }
    } catch (error) {
        console.error('Erro detalhado:', error);
        
        // Modo de teste - adiciona localmente se a API não estiver disponível
        const novaMeta = {
            id: Date.now(),
            nome: nome,
            valor: valor,
            observacoes: observacoes,
            created_at: new Date().toISOString()
        };
        
        metas.push(novaMeta);
        alert('Meta criada com sucesso! (Modo teste - dados salvos localmente)');
        fecharModal('modalMeta');
        document.getElementById('formMeta').reset();
        atualizarListaMetas();
        atualizarResumo();
    }
});

// Ver detalhes da meta
function verDetalhesMeta(metaId) {
    const meta = metas.find(m => m.id === metaId);
    if (!meta) return;
    
    document.getElementById('detalhesMetaTitulo').textContent = meta.nome;
    document.getElementById('detalhesValor').textContent = `R$ ${meta.valor.toFixed(2)}`;
    document.getElementById('detalhesObservacoes').textContent = meta.observacoes || 'Nenhuma observação.';
    document.getElementById('detalhesData').textContent = new Date(meta.created_at).toLocaleDateString('pt-BR');
    
    document.getElementById('modalDetalhesMeta').classList.add('active');
}

function editarMeta(metaId) {
    // Implementar edição de meta
    alert('Funcionalidade de edição em desenvolvimento!');
}

function excluirMeta(metaId) {
    if (confirm('Tem certeza que deseja excluir esta meta?')) {
        // Remove a meta localmente
        metas = metas.filter(m => m.id !== metaId);
        atualizarListaMetas();
        atualizarResumo();
        alert('Meta excluída com sucesso!');
    }
}

// Navegação
function voltarDashboard() {
    window.location.href = '/dashboard';
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}

// Event listener para o filtro de meses
document.getElementById('filtroMes').addEventListener('change', function() {
    atualizarListaSalarios();
});