// Sistema de Cadastro Escolar
class SistemaEscolar {
    constructor() {
        this.dados = {
            escolas: []
        };
        this.estudantesTemporarios = [];
        this.autoSaveTimeout = null;
        this.usuarioLogado = null;
        this.usuarios = [];
        this.db = null; // Firebase Firestore
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initFirebase();
        this.verificarLogin();
    }

    async initFirebase() {
        try {
            // Aguardar Firebase carregar
            while (!window.db) {
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            this.db = window.db;
            console.log('Firebase conectado:', this.db);
            
            // Carregar dados do Firebase
            await this.carregarDadosFirebase();
            await this.carregarUsuariosFirebase();
        } catch (error) {
            console.error('Erro ao conectar Firebase:', error);
            // Fallback para localStorage
            this.carregarDados();
            this.carregarUsuarios();
        }
    }

    // Funções Firebase
    async carregarDadosFirebase() {
        try {
            const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js");
            
            // Se for admin, carrega dados globais
            if (this.usuarioLogado && this.usuarioLogado.tipo === 'admin') {
                const docRef = doc(this.db, 'sistema', 'dados');
                const docSnap = await getDoc(docRef);
                
                if (docSnap.exists()) {
                    this.dados = docSnap.data();
                    console.log('Dados carregados do Firebase (admin):', this.dados);
                } else {
                    console.log('Nenhum dado encontrado no Firebase, usando dados padrão');
                }
            } else {
                // Se for professor, carrega dados do usuário específico
                const userId = this.usuarioLogado ? this.usuarioLogado.id : 'default';
                const docRef = doc(this.db, 'usuarios', userId);
                const docSnap = await getDoc(docRef);
                
                if (docSnap.exists()) {
                    this.dados = docSnap.data().dados || { escolas: [] };
                    console.log('Dados carregados do Firebase (usuário):', this.dados);
                } else {
                    console.log('Nenhum dado encontrado no Firebase, usando dados padrão');
                }
            }
        } catch (error) {
            console.error('Erro ao carregar dados do Firebase:', error);
            throw error;
        }
    }

    async salvarDadosFirebase() {
        try {
            const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js");
            
            // Se for admin, salva dados globais
            if (this.usuarioLogado && this.usuarioLogado.tipo === 'admin') {
                const docRef = doc(this.db, 'sistema', 'dados');
                await setDoc(docRef, this.dados);
                console.log('Dados salvos no Firebase (admin):', this.dados);
            } else {
                // Se for professor, salva dados do usuário específico
                const userId = this.usuarioLogado ? this.usuarioLogado.id : 'default';
                const docRef = doc(this.db, 'usuarios', userId);
                await setDoc(docRef, { dados: this.dados });
                console.log('Dados salvos no Firebase (usuário):', this.dados);
            }
        } catch (error) {
            console.error('Erro ao salvar dados no Firebase:', error);
            throw error;
        }
    }

    async carregarUsuariosFirebase() {
        try {
            const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js");
            const docRef = doc(this.db, 'sistema', 'usuarios');
            const docSnap = await getDoc(docRef);
            
            if (docSnap.exists()) {
                this.usuarios = docSnap.data().usuarios || [];
                console.log('Usuários carregados do Firebase:', this.usuarios);
            } else {
                console.log('Nenhum usuário encontrado no Firebase, usando dados padrão');
                // Criar usuário admin padrão
                this.criarUsuarioAdminPadrao();
            }
        } catch (error) {
            console.error('Erro ao carregar usuários do Firebase:', error);
            throw error;
        }
    }

    async salvarUsuariosFirebase() {
        try {
            const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js");
            const docRef = doc(this.db, 'sistema', 'usuarios');
            await setDoc(docRef, { usuarios: this.usuarios });
            console.log('Usuários salvos no Firebase:', this.usuarios);
        } catch (error) {
            console.error('Erro ao salvar usuários no Firebase:', error);
            throw error;
        }
    }

    criarUsuarioAdminPadrao() {
        const adminPadrao = {
            id: Date.now(),
            nome: 'Administrador',
            cpf: '01099080150',
            email: 'admin@sistema.com',
            senha: 'brasilia85',
            tipo: 'admin',
            dataCriacao: new Date().toISOString()
        };
        this.usuarios.push(adminPadrao);
        this.salvarUsuariosFirebase();
    }

    verificarLogin() {
        console.log('Verificando login...');
        
        try {
            const usuarioLogado = localStorage.getItem('usuarioLogado');
            console.log('Usuário logado no localStorage:', usuarioLogado);
            
            if (usuarioLogado && usuarioLogado !== 'null' && usuarioLogado !== 'undefined') {
                this.usuarioLogado = JSON.parse(usuarioLogado);
                console.log('Usuário encontrado, mostrando sistema');
                this.mostrarSistema();
            } else {
                console.log('Nenhum usuário logado, mostrando tela de login');
                this.mostrarLogin();
            }
        } catch (error) {
            console.error('Erro ao verificar login:', error);
            console.log('Erro na verificação, mostrando tela de login');
            this.mostrarLogin();
        }
    }

    mostrarLogin() {
        console.log('Mostrando tela de login...');
        
        try {
            const loginScreen = document.getElementById('loginScreen');
            const mainApp = document.getElementById('mainApp');
            
            if (loginScreen) {
                loginScreen.style.display = 'flex';
                loginScreen.style.visibility = 'visible';
                loginScreen.style.opacity = '1';
                loginScreen.classList.remove('hidden');
                console.log('Tela de login exibida');
            } else {
                console.error('Elemento loginScreen não encontrado');
            }
            
            if (mainApp) {
                mainApp.style.display = 'none';
                mainApp.style.visibility = 'hidden';
                console.log('Aplicação principal ocultada');
            } else {
                console.error('Elemento mainApp não encontrado');
            }
            
            // Forçar foco na tela de login
            setTimeout(() => {
                if (loginScreen) {
                    loginScreen.scrollIntoView({ behavior: 'smooth' });
                }
            }, 100);
            
        } catch (error) {
            console.error('Erro ao mostrar tela de login:', error);
        }
    }

    mostrarSistema() {
        console.log('Mostrando sistema...');
        
        try {
            // Ocultar tela de login
            const loginScreen = document.getElementById('loginScreen');
            if (loginScreen) {
                loginScreen.style.display = 'none';
                loginScreen.style.visibility = 'hidden';
                console.log('Tela de login ocultada');
            }
            
            // Mostrar aplicação principal
            const mainApp = document.getElementById('mainApp');
            if (mainApp) {
                mainApp.style.display = 'flex';
                mainApp.style.visibility = 'visible';
                console.log('Aplicação principal exibida');
            }
            
            // Mostrar/ocultar aba admin baseado no tipo de usuário
            const adminTab = document.getElementById('adminTab');
            if (adminTab) {
                if (this.usuarioLogado && this.usuarioLogado.tipo === 'admin') {
                    adminTab.style.display = 'block';
                    console.log('Aba admin exibida');
                } else {
                    adminTab.style.display = 'none';
                    console.log('Aba admin ocultada');
                }
            }
            
            // Ativar aba padrão (Apresentação)
            setTimeout(async () => {
                await this.mostrarAba('apresentacao');
            }, 50);
            
            // Atualizar registros
            this.atualizarRegistros();
            
            console.log('Sistema exibido com sucesso');
            
        } catch (error) {
            console.error('Erro ao mostrar sistema:', error);
        }
    }

    setupEventListeners() {
        // Navegação entre abas
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', async (e) => {
                const tab = e.currentTarget.dataset.tab;
                console.log('Menu clicado:', tab);
                await this.mostrarAba(tab);
            });
        });

        // Formulário de cadastro
        document.getElementById('cadastroForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.salvarDados();
        });

        // Formulário de login
        document.getElementById('loginForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.fazerLogin();
        });

        // Formulário de usuário
        document.getElementById('usuarioForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.salvarUsuario();
        });

        // Formulário de alterar senha
        document.getElementById('alterarSenhaForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.alterarSenha();
        });

        // Formulário de trocar senha (na tela de login)
        document.getElementById('formTrocarSenha').addEventListener('submit', (e) => {
            e.preventDefault();
            this.trocarSenha();
        });
    }

    async mostrarAba(tabName) {
        console.log('Mostrando aba:', tabName);
        
        try {
            // Atualizar menu lateral
            document.querySelectorAll('.menu-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // Verificar se o item de menu existe antes de adicionar a classe
            const menuItem = document.querySelector(`[data-tab="${tabName}"]`);
            if (menuItem) {
                menuItem.classList.add('active');
                console.log('Menu item ativado:', tabName);
            } else {
                console.warn('Menu item não encontrado:', tabName);
            }

            // Mostrar conteúdo da aba
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            
            // Verificar se a aba existe antes de tentar adicionar a classe
            const tabElement = document.getElementById(tabName);
            if (tabElement) {
                tabElement.classList.add('active');
                console.log('Aba ativada:', tabName);
            } else {
                console.warn('Aba não encontrada:', tabName);
            }
        } catch (error) {
            console.error('Erro ao mostrar aba:', error);
        }

        // Se for a aba de registros, atualizar a lista
        if (tabName === 'registros') {
            this.atualizarRegistros();
        }
        
        // Se for a aba de missões, atualizar a lista de turmas
        if (tabName === 'missoes') {
            // Recarregar dados do localStorage para garantir que estão atualizados
            this.carregarDados();
            this.atualizarTurmasMissoes();
        }
        
        // Se for a aba de cadastrar, garantir que todas as seções estejam visíveis
        if (tabName === 'cadastrar') {
            this.restaurarFormularioCadastro();
        }
        
        // Se for a aba de resultados, carregar dados de resultados
        if (tabName === 'resultados') {
            this.carregarDados();
            this.atualizarResultados();
        }
        
        // Se for a aba de admin, carregar dados de admin
        if (tabName === 'admin') {
            this.carregarDados();
            this.carregarUsuarios();
            await this.atualizarEstatisticasAdmin();
        }
        
        // Se for logout
        if (tabName === 'logout') {
            console.log('Logout detectado, chamando fazerLogout()');
            this.fazerLogout();
            return; // Não continuar com o resto da função
        }
    }

    async salvarDados() {
        const formData = new FormData(document.getElementById('cadastroForm'));
        
        const dadosEscola = {
            nome: formData.get('escolaNome')
        };

        const dadosTurma = {
            nome: formData.get('turmaNome'),
            professor: formData.get('turmaProfessor'),
            componente: formData.get('turmaComponente')
        };

        // Verificar se há estudantes na lista temporária
        if (this.estudantesTemporarios.length === 0) {
            this.mostrarMensagem('Adicione pelo menos um estudante antes de salvar', 'error');
            return;
        }

        // Verificar se a escola já existe
        let escolaExistente = this.dados.escolas.find(escola => 
            escola.nome.toLowerCase() === dadosEscola.nome.toLowerCase()
        );

        if (!escolaExistente) {
            // Criar nova escola
            escolaExistente = {
                id: Date.now(),
                ...dadosEscola,
                turmas: [],
                professorId: this.usuarioLogado ? this.usuarioLogado.id : null
            };
            this.dados.escolas.push(escolaExistente);
        }

        // Verificar se a turma já existe na escola
        let turmaExistente = escolaExistente.turmas.find(turma => 
            turma.nome.toLowerCase() === dadosTurma.nome.toLowerCase() &&
            turma.professor.toLowerCase() === dadosTurma.professor.toLowerCase() &&
            turma.componente.toLowerCase() === dadosTurma.componente.toLowerCase()
        );

        if (!turmaExistente) {
            // Criar nova turma
            turmaExistente = {
                id: Date.now() + Math.random(),
                nome: dadosTurma.nome,
                professor: dadosTurma.professor,
                componente: dadosTurma.componente,
                estudantes: []
            };
            escolaExistente.turmas.push(turmaExistente);
        } else {
            // Se a turma já existe, limpar os estudantes existentes para substituir
            turmaExistente.estudantes = [];
        }

        // Adicionar todos os estudantes temporários à turma
        this.estudantesTemporarios.forEach(estudante => {
            const novoEstudante = {
                id: estudante.id || Date.now() + Math.random() * 1000,
                nome: estudante.nome
            };
            turmaExistente.estudantes.push(novoEstudante);
        });

        // Salvar dados específicos do usuário
        await this.salvarDadosLocal();
        console.log('Dados salvos:', this.dados);
        
        // Mostrar mensagem de sucesso
        this.mostrarMensagem('Dados salvos com sucesso!', 'success');
        
        // Limpar formulário e estudantes temporários
        this.limparFormulario();
        this.estudantesTemporarios = [];
        this.atualizarListaEstudantes();
        
        // Ir para aba de registros
        await this.mostrarAba('registros');
    }

    async salvarDadosLocal() {
        try {
            if (this.db) {
                await this.salvarDadosFirebase();
            } else {
                // Salvar no localStorage com chave específica do usuário
                const chaveUsuario = this.usuarioLogado ? `sistemaEscolar_${this.usuarioLogado.id}` : 'sistemaEscolar';
                localStorage.setItem(chaveUsuario, JSON.stringify(this.dados));
            }
        } catch (error) {
            console.error('Erro ao salvar dados:', error);
            // Fallback para localStorage
            const chaveUsuario = this.usuarioLogado ? `sistemaEscolar_${this.usuarioLogado.id}` : 'sistemaEscolar';
            localStorage.setItem(chaveUsuario, JSON.stringify(this.dados));
        }
    }

    carregarDados() {
        // Esta função agora é chamada apenas como fallback
        const chaveUsuario = this.usuarioLogado ? `sistemaEscolar_${this.usuarioLogado.id}` : 'sistemaEscolar';
        const dadosSalvos = localStorage.getItem(chaveUsuario);
        if (dadosSalvos) {
            this.dados = JSON.parse(dadosSalvos);
            console.log('Dados carregados do localStorage:', this.dados);
        } else {
            console.log('Nenhum dado encontrado no localStorage');
        }
    }

    atualizarRegistros() {
        const container = document.getElementById('listaEscolas');
        
        // Filtrar dados por usuário (admin vê tudo, professor vê apenas seus dados)
        let escolasParaMostrar = this.dados.escolas;
        
        if (this.usuarioLogado && this.usuarioLogado.tipo !== 'admin') {
            // Para professores, mostrar apenas suas próprias escolas
            escolasParaMostrar = this.dados.escolas.filter(escola => 
                escola.professorId === this.usuarioLogado.id
            );
        }
        
        if (escolasParaMostrar.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🏫</div>
                    <h3>Nenhuma escola cadastrada</h3>
                    <p>Cadastre uma escola para começar</p>
                </div>
            `;
            return;
        }

        container.innerHTML = escolasParaMostrar.map(escola => `
            <div class="escola-card">
                <div class="escola-header" onclick="sistemaEscolar.toggleEscola(${escola.id})">
                    <div>
                        <div class="escola-nome">${escola.nome}</div>
                        <div class="escola-subtitle">Clique para expandir e ver turmas</div>
                    </div>
                    <div class="escola-stats">
                        <span>${escola.turmas.length} turma(s)</span>
                        <div class="expand-icon">▼</div>
                    </div>
                </div>
                <div class="escola-actions">
                    <button class="btn btn-delete" onclick="sistemaEscolar.excluirEscola(${escola.id})">
                        Excluir Escola
                    </button>
                </div>
                <div class="escola-detalhes" id="detalhes-${escola.id}">
                    ${this.renderizarTurmas(escola.turmas, escola.id)}
                </div>
            </div>
        `).join('');
    }

    renderizarTurmas(turmas, escolaId) {
        console.log('renderizarTurmas chamada com:', { turmas, escolaId });
        
        if (turmas.length === 0) {
            return '<p style="color: #7f8c8d; text-align: center; padding: 20px;">Nenhuma turma cadastrada</p>';
        }

        return turmas.map(turma => `
            <div class="turma-section">
                <div class="turma-header">
                    <div class="turma-info-display">
                        <div class="turma-title">${turma.nome} - ${turma.professor}</div>
                        <div class="turma-details">
                            <span class="turma-detail-item">Turma: ${turma.nome}</span>
                            <span class="turma-detail-item">Professor: ${turma.professor}</span>
                            <span class="turma-detail-item">Componente: ${turma.componente}</span>
                            <span class="turma-detail-item">Estudantes: ${turma.estudantes.length}</span>
                        </div>
                    </div>
                </div>
                <div class="turma-actions">
                    <button class="btn btn-incluir-excluir" onclick="event.stopPropagation(); console.log('Botão clicado!', ${escolaId}, ${turma.id}); sistemaEscolar.gerenciarEstudantes(${escolaId}, ${turma.id})" data-escola-id="${escolaId}" data-turma-id="${turma.id}">
                        Incluir/Excluir Estudantes
                    </button>
                    <button class="btn btn-delete" onclick="sistemaEscolar.excluirTurma(${escolaId}, ${turma.id})">
                        Excluir Turma
                    </button>
                </div>
                <div class="estudantes-lista">
                    ${this.renderizarEstudantes(turma.estudantes, escolaId, turma.id)}
                </div>
            </div>
        `).join('');
    }

    renderizarEstudantes(estudantes, escolaId, turmaId) {
        if (estudantes.length === 0) {
            return '<p style="color: #7f8c8d; text-align: center; padding: 10px;">Nenhum estudante cadastrado</p>';
        }

        return estudantes.map(estudante => `
            <div class="estudante-item">
                <div>
                    <div class="estudante-nome">${estudante.nome}</div>
                </div>
            </div>
        `).join('');
    }

    toggleEscola(escolaId) {
        const detalhes = document.getElementById(`detalhes-${escolaId}`);
        const card = detalhes.closest('.escola-card');
        if (detalhes) {
            detalhes.classList.toggle('active');
            card.classList.toggle('expanded');
        }
    }

    // Função para gerenciar estudantes de uma turma específica
    async gerenciarEstudantes(escolaId, turmaId) {
        console.log('gerenciarEstudantes chamada com:', { escolaId, turmaId });
        console.log('Dados disponíveis:', this.dados);
        
        const escola = this.dados.escolas.find(e => e.id === escolaId);
        const turma = escola?.turmas.find(t => t.id === turmaId);
        
        console.log('Escola encontrada:', escola);
        console.log('Turma encontrada:', turma);
        
        if (!escola || !turma) {
            this.mostrarMensagem('Dados não encontrados', 'error');
            return;
        }
        
        // Armazenar IDs para referência
        this.escolaEditando = escolaId;
        this.turmaEditando = turmaId;
        
        // Preencher informações da turma
        const infoEscola = document.getElementById('infoEscola');
        const infoProfessor = document.getElementById('infoProfessor');
        const infoComponente = document.getElementById('infoComponente');
        
        console.log('Elementos HTML encontrados:', { infoEscola, infoProfessor, infoComponente });
        
        if (infoEscola) infoEscola.textContent = escola.nome;
        if (infoProfessor) infoProfessor.textContent = turma.professor;
        if (infoComponente) infoComponente.textContent = turma.componente;
        
        // Limpar lista temporária primeiro
        this.estudantesTemporarios = [];
        
        // Carregar estudantes da turma
        this.estudantesTemporarios = turma.estudantes.map(estudante => ({
            id: estudante.id,
            nome: estudante.nome
        }));
        
        console.log('Estudantes carregados:', this.estudantesTemporarios);
        
        this.atualizarListaEstudantesTurma();
        
        // Mostrar seção de gerenciamento
        const gerenciarSection = document.getElementById('gerenciarEstudantes');
        console.log('Seção gerenciarEstudantes encontrada:', gerenciarSection);
        
        if (gerenciarSection) {
            gerenciarSection.style.display = 'block';
            gerenciarSection.style.visibility = 'visible';
            gerenciarSection.style.opacity = '1';
            gerenciarSection.style.zIndex = '1000';
            console.log('Seção gerenciarEstudantes mostrada');
            console.log('Estilo da seção:', {
                display: gerenciarSection.style.display,
                visibility: gerenciarSection.style.visibility,
                opacity: gerenciarSection.style.opacity,
                zIndex: gerenciarSection.style.zIndex
            });
            
            // Fazer scroll para a seção
            gerenciarSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            console.error('Seção gerenciarEstudantes não encontrada!');
        }
        
        // Esconder seções de cadastro normal (exceto gerenciarEstudantes)
        document.querySelectorAll('.form-section:not(#gerenciarEstudantes)').forEach(section => {
            if (section.id !== 'gerenciarEstudantes') {
                section.style.display = 'none';
            }
        });
        
        // Esconder especificamente as seções de cadastro normal
        const secoesParaEsconder = [
            'escolaNome',
            'turmaNome', 
            'turmaProfessor',
            'turmaComponente',
            'estudanteNome'
        ];
        
        secoesParaEsconder.forEach(id => {
            const elemento = document.getElementById(id);
            if (elemento) {
                const secao = elemento.closest('.form-section');
                if (secao && secao.id !== 'gerenciarEstudantes') {
                    secao.style.display = 'none';
                }
            }
        });
        
        // Ir para aba de cadastrar para mostrar a seção
        await this.mostrarAba('cadastrar');
        this.mostrarMensagem('Gerenciando turma: ' + turma.professor + ' - ' + turma.componente, 'info');
        
        // Log adicional para debug
        console.log('Finalizando gerenciarEstudantes - seção deve estar visível');
        console.log('Estado da seção após configuração:', document.getElementById('gerenciarEstudantes')?.style.display);
        
        // Forçar exibição da seção após um pequeno delay
        setTimeout(() => {
            const section = document.getElementById('gerenciarEstudantes');
            if (section) {
                section.style.display = 'block';
                section.style.visibility = 'visible';
                section.style.opacity = '1';
                section.scrollIntoView({ behavior: 'smooth', block: 'start' });
                console.log('Seção forçada a aparecer após timeout');
            }
        }, 100);
    }

    excluirEscola(escolaId) {
        if (confirm('Tem certeza que deseja excluir esta escola e todos os seus dados?')) {
            this.dados.escolas = this.dados.escolas.filter(e => e.id !== escolaId);
            this.salvarDadosLocal();
            this.atualizarRegistros();
            this.mostrarMensagem('Escola excluída com sucesso', 'success');
        }
    }


    excluirTurma(escolaId, turmaId) {
        if (confirm('Tem certeza que deseja excluir esta turma e todos os seus estudantes?')) {
            const escola = this.dados.escolas.find(e => e.id === escolaId);
            if (escola) {
                escola.turmas = escola.turmas.filter(t => t.id !== turmaId);
                this.salvarDadosLocal();
                this.atualizarRegistros();
                this.mostrarMensagem('Turma excluída com sucesso', 'success');
            }
        }
    }


    // Funções para gerenciar estudantes
    adicionarNovoEstudante() {
        const nomeEstudante = document.getElementById('novoEstudante').value.trim();
        
        if (!nomeEstudante) {
            this.mostrarMensagem('Por favor, digite o nome do estudante', 'error');
            return;
        }

        // Verificar se já existe
        const existe = this.estudantesTemporarios.some(estudante => 
            estudante.nome.toLowerCase() === nomeEstudante.toLowerCase()
        );

        if (existe) {
            this.mostrarMensagem('Este estudante já foi adicionado', 'error');
            return;
        }

        // Adicionar à lista temporária
        this.estudantesTemporarios.push({
            id: Date.now() + Math.random(),
            nome: nomeEstudante
        });

        // Limpar campo
        document.getElementById('novoEstudante').value = '';
        
        // Atualizar lista
        this.atualizarListaEstudantesTurma();
        
        this.mostrarMensagem('Estudante adicionado!', 'success');
    }

    removerEstudanteTurma(id) {
        this.estudantesTemporarios = this.estudantesTemporarios.filter(estudante => estudante.id !== id);
        this.atualizarListaEstudantesTurma();
    }

    atualizarListaEstudantesTurma() {
        const container = document.getElementById('listaEstudantesTurma');
        
        if (this.estudantesTemporarios.length === 0) {
            container.innerHTML = '<p style="color: #7f8c8d; text-align: center; padding: 20px;">Nenhum estudante cadastrado</p>';
            return;
        }

        container.innerHTML = this.estudantesTemporarios.map(estudante => `
            <div class="estudante-turma-item">
                <div class="estudante-turma-nome">${estudante.nome}</div>
                <button class="btn-remove" onclick="sistemaEscolar.removerEstudanteTurma(${estudante.id})" title="Remover estudante">
                    🗑️
                </button>
            </div>
        `).join('');
    }

    async salvarEstudantesTurma() {
        if (!this.escolaEditando || !this.turmaEditando) {
            this.mostrarMensagem('Erro: dados de referência não encontrados', 'error');
            return;
        }

        const escola = this.dados.escolas.find(e => e.id === this.escolaEditando);
        const turma = escola?.turmas.find(t => t.id === this.turmaEditando);
        
        if (turma) {
            // Substituir estudantes da turma
            turma.estudantes = this.estudantesTemporarios.map(estudante => ({
                id: estudante.id,
                nome: estudante.nome
            }));
            
            await this.salvarDadosLocal();
            this.atualizarRegistros();
            this.cancelarGerenciamento();
            this.mostrarMensagem('Estudantes atualizados com sucesso!', 'success');
        }
    }

    cancelarGerenciamento() {
        document.getElementById('gerenciarEstudantes').style.display = 'none';
        
        // Mostrar seções de cadastro normal novamente
        document.querySelectorAll('.form-section').forEach(section => {
            section.style.display = 'block';
        });
        
        // Mostrar especificamente as seções que foram escondidas
        const secoesParaMostrar = [
            'escolaNome',
            'turmaNome', 
            'turmaProfessor',
            'turmaComponente',
            'estudanteNome'
        ];
        
        secoesParaMostrar.forEach(id => {
            const elemento = document.getElementById(id);
            if (elemento) {
                const secao = elemento.closest('.form-section');
                if (secao) {
                    secao.style.display = 'block';
                }
            }
        });
        
        this.escolaEditando = null;
        this.turmaEditando = null;
        this.estudantesTemporarios = [];
        
        // Limpar campo de estudante
        const estudanteInput = document.getElementById('estudanteNome');
        if (estudanteInput) {
            estudanteInput.value = '';
        }
    }

    restaurarFormularioCadastro() {
        // Garantir que todas as seções do formulário estejam visíveis
        document.querySelectorAll('.form-section').forEach(section => {
            section.style.display = 'block';
        });
        
        // Só esconder a seção de gerenciamento se não estiver sendo usada
        if (!this.escolaEditando && !this.turmaEditando) {
            document.getElementById('gerenciarEstudantes').style.display = 'none';
        }
    }

    // Funções para Missões
    atualizarTurmasMissoes() {
        const container = document.getElementById('listaTurmasMissoes');
        
        console.log('Atualizando turmas para missões:', this.dados);
        
        if (this.dados.escolas.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📚</div>
                    <h3>Nenhuma turma cadastrada</h3>
                    <p>Cadastre escolas e turmas primeiro</p>
                </div>
            `;
            return;
        }

        let turmasHTML = '';
        
        // Filtrar dados por usuário (admin vê tudo, professor vê apenas seus dados)
        let escolasParaMostrar = this.dados.escolas;
        
        if (this.usuarioLogado && this.usuarioLogado.tipo !== 'admin') {
            // Para professores, mostrar apenas suas próprias escolas
            escolasParaMostrar = this.dados.escolas.filter(escola => 
                escola.professorId === this.usuarioLogado.id
            );
        }
        
        escolasParaMostrar.forEach(escola => {
            console.log('Processando escola:', escola);
            escola.turmas.forEach(turma => {
                console.log('Processando turma:', turma);
                turmasHTML += `
                    <div class="turma-card-missao" onclick="sistemaEscolar.selecionarTurmaMissao('${escola.id}', '${turma.id}')">
                        <h4>${escola.nome}</h4>
                        <p><strong>Turma:</strong> ${turma.nome}</p>
                        <p><strong>Professor:</strong> ${turma.professor}</p>
                        <p><strong>Componente:</strong> ${turma.componente}</p>
                        <p><strong>Estudantes:</strong> ${turma.estudantes.length}</p>
                    </div>
                `;
            });
        });

        container.innerHTML = turmasHTML;
        console.log('HTML gerado:', turmasHTML);
    }

    selecionarTurmaMissao(escolaId, turmaId) {
        console.log('Buscando turma:', { escolaId, turmaId });
        console.log('Dados disponíveis:', this.dados);
        
        const escola = this.dados.escolas.find(e => e.id == escolaId);
        const turma = escola?.turmas.find(t => t.id == turmaId);
        
        console.log('Escola encontrada:', escola);
        console.log('Turma encontrada:', turma);
        
        if (!escola) {
            this.mostrarMensagem('Escola não encontrada', 'error');
            return;
        }
        
        if (!turma) {
            this.mostrarMensagem('Turma não encontrada', 'error');
            return;
        }

        // Armazenar referências
        this.escolaMissao = escolaId;
        this.turmaMissao = turmaId;

        // Atualizar cabeçalho
        document.getElementById('turmaSelecionada').textContent = 
            `${escola.nome} - ${turma.nome} - ${turma.professor} - ${turma.componente}`;

        // Carregar pontuações existentes ou inicializar
        this.carregarPontuacoesTurma(turma);

        // Mostrar container de pontuação
        document.getElementById('pontuacaoContainer').style.display = 'block';
    }

    carregarPontuacoesTurma(turma) {
        const tbody = document.getElementById('tabelaPontuacoes');
        
        if (turma.estudantes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="12" style="text-align: center; padding: 20px; color: #7f8c8d;">Nenhum estudante cadastrado nesta turma</td></tr>';
            return;
        }

        let html = '';
        turma.estudantes.forEach(estudante => {
            const pontuacoes = estudante.pontuacoes || {
                presenca: 0,
                colaboracao: 0,
                participacao: 0,
                simulado: 0,
                listaAtividade: 0,
                vistoCaderno: 0,
                leituraLivros: 0,
                apresentacao: 0,
                quiz: 0,
                producaoTextual: 0
            };

            const total = Object.values(pontuacoes).reduce((sum, val) => sum + (val || 0), 0);

            html += `
                <tr>
                    <td class="estudante-nome">${estudante.nome}</td>
                    <td><input type="number" class="pontuacao-input" data-estudante="${estudante.id}" data-campo="presenca" value="${pontuacoes.presenca}" min="0" max="10" onchange="sistemaEscolar.calcularTotal('${estudante.id}')"></td>
                    <td><input type="number" class="pontuacao-input" data-estudante="${estudante.id}" data-campo="colaboracao" value="${pontuacoes.colaboracao}" min="0" max="20" onchange="sistemaEscolar.calcularTotal('${estudante.id}')"></td>
                    <td><input type="number" class="pontuacao-input" data-estudante="${estudante.id}" data-campo="participacao" value="${pontuacoes.participacao}" min="0" max="15" onchange="sistemaEscolar.calcularTotal('${estudante.id}')"></td>
                    <td><input type="number" class="pontuacao-input" data-estudante="${estudante.id}" data-campo="simulado" value="${pontuacoes.simulado}" min="0" max="30" onchange="sistemaEscolar.calcularTotal('${estudante.id}')"></td>
                    <td><input type="number" class="pontuacao-input" data-estudante="${estudante.id}" data-campo="listaAtividade" value="${pontuacoes.listaAtividade}" min="0" max="50" onchange="sistemaEscolar.calcularTotal('${estudante.id}')"></td>
                    <td><input type="number" class="pontuacao-input" data-estudante="${estudante.id}" data-campo="vistoCaderno" value="${pontuacoes.vistoCaderno}" min="0" max="25" onchange="sistemaEscolar.calcularTotal('${estudante.id}')"></td>
                    <td><input type="number" class="pontuacao-input" data-estudante="${estudante.id}" data-campo="leituraLivros" value="${pontuacoes.leituraLivros}" min="0" max="20" onchange="sistemaEscolar.calcularTotal('${estudante.id}')"></td>
                    <td><input type="number" class="pontuacao-input" data-estudante="${estudante.id}" data-campo="apresentacao" value="${pontuacoes.apresentacao}" min="0" max="60" onchange="sistemaEscolar.calcularTotal('${estudante.id}')"></td>
                    <td><input type="number" class="pontuacao-input" data-estudante="${estudante.id}" data-campo="quiz" value="${pontuacoes.quiz}" min="0" max="20" onchange="sistemaEscolar.calcularTotal('${estudante.id}')"></td>
                    <td><input type="number" class="pontuacao-input" data-estudante="${estudante.id}" data-campo="producaoTextual" value="${pontuacoes.producaoTextual}" min="0" max="60" onchange="sistemaEscolar.calcularTotal('${estudante.id}')"></td>
                    <td class="total-cell" id="total-${estudante.id}">${total}</td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    }

    calcularTotal(estudanteId) {
        const inputs = document.querySelectorAll(`[data-estudante="${estudanteId}"]`);
        let total = 0;
        
        inputs.forEach(input => {
            const valor = parseInt(input.value) || 0;
            total += valor;
        });

        document.getElementById(`total-${estudanteId}`).textContent = total;
        
        // Disparar salvamento automático
        this.dispararAutoSave();
    }

    dispararAutoSave() {
        // Cancelar timeout anterior se existir
        if (this.autoSaveTimeout) {
            clearTimeout(this.autoSaveTimeout);
        }

        // Mostrar indicador de salvamento
        this.mostrarIndicadorSalvamento();

        // Configurar novo timeout para salvar após 2 segundos de inatividade
        this.autoSaveTimeout = setTimeout(() => {
            this.salvarPontuacoesAutomatico();
        }, 2000);
    }

    mostrarIndicadorSalvamento() {
        // Remover indicador anterior se existir
        const indicadorAnterior = document.querySelector('.auto-save-indicator');
        if (indicadorAnterior) {
            indicadorAnterior.remove();
        }

        // Criar novo indicador
        const indicador = document.createElement('div');
        indicador.className = 'auto-save-indicator';
        indicador.innerHTML = '💾 Salvando automaticamente...';
        indicador.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #3498db;
            color: white;
            padding: 10px 15px;
            border-radius: 5px;
            font-size: 0.9rem;
            z-index: 1000;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            animation: fadeIn 0.3s ease;
        `;

        document.body.appendChild(indicador);

        // Remover após 3 segundos
        setTimeout(() => {
            if (indicador.parentNode) {
                indicador.style.animation = 'fadeOut 0.3s ease';
                setTimeout(() => indicador.remove(), 300);
            }
        }, 3000);
    }

    salvarPontuacoesAutomatico() {
        if (!this.escolaMissao || !this.turmaMissao) {
            return;
        }

        const escola = this.dados.escolas.find(e => e.id == this.escolaMissao);
        const turma = escola?.turmas.find(t => t.id == this.turmaMissao);
        
        if (!turma) {
            return;
        }

        // Coletar todas as pontuações
        const inputs = document.querySelectorAll('.pontuacao-input');
        inputs.forEach(input => {
            const estudanteId = input.dataset.estudante;
            const campo = input.dataset.campo;
            const valor = parseInt(input.value) || 0;

            const estudante = turma.estudantes.find(e => e.id == estudanteId);
            if (estudante) {
                if (!estudante.pontuacoes) {
                    estudante.pontuacoes = {};
                }
                estudante.pontuacoes[campo] = valor;
            }
        });

        // Salvar no localStorage
        this.salvarDadosLocal();
        
        // Mostrar indicador de sucesso
        this.mostrarIndicadorSucesso();
    }

    mostrarIndicadorSucesso() {
        const indicador = document.createElement('div');
        indicador.className = 'auto-save-success';
        indicador.innerHTML = '✅ Salvo automaticamente';
        indicador.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #27ae60;
            color: white;
            padding: 10px 15px;
            border-radius: 5px;
            font-size: 0.9rem;
            z-index: 1000;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            animation: fadeIn 0.3s ease;
        `;

        document.body.appendChild(indicador);

        setTimeout(() => {
            if (indicador.parentNode) {
                indicador.style.animation = 'fadeOut 0.3s ease';
                setTimeout(() => indicador.remove(), 300);
            }
        }, 2000);
    }

    salvarPontuacoes() {
        if (!this.escolaMissao || !this.turmaMissao) {
            this.mostrarMensagem('Erro: turma não selecionada', 'error');
            return;
        }

        const escola = this.dados.escolas.find(e => e.id === this.escolaMissao);
        const turma = escola?.turmas.find(t => t.id === this.turmaMissao);
        
        if (!turma) {
            this.mostrarMensagem('Turma não encontrada', 'error');
            return;
        }

        // Coletar todas as pontuações
        const inputs = document.querySelectorAll('.pontuacao-input');
        inputs.forEach(input => {
            const estudanteId = input.dataset.estudante;
            const campo = input.dataset.campo;
            const valor = parseInt(input.value) || 0;

            const estudante = turma.estudantes.find(e => e.id == estudanteId);
            if (estudante) {
                if (!estudante.pontuacoes) {
                    estudante.pontuacoes = {};
                }
                estudante.pontuacoes[campo] = valor;
            }
        });

        // Salvar no localStorage
        this.salvarDadosLocal();
        this.mostrarMensagem('Pontuações salvas com sucesso!', 'success');
    }

    // Funções para Resultados
    atualizarResultados() {
        this.carregarFiltros();
        this.calcularEstatisticas();
        this.gerarRanking();
        this.gerarGraficos();
    }

    carregarFiltros() {
        const filtroEscola = document.getElementById('filtroEscola');
        const filtroTurma = document.getElementById('filtroTurma');
        
        // Filtrar dados por usuário (admin vê tudo, professor vê apenas seus dados)
        let escolasParaMostrar = this.dados.escolas;
        
        if (this.usuarioLogado && this.usuarioLogado.tipo !== 'admin') {
            // Para professores, mostrar apenas suas próprias escolas
            escolasParaMostrar = this.dados.escolas.filter(escola => 
                escola.professorId === this.usuarioLogado.id
            );
        }
        
        // Carregar escolas
        filtroEscola.innerHTML = '<option value="">Todas as escolas</option>';
        escolasParaMostrar.forEach(escola => {
            filtroEscola.innerHTML += `<option value="${escola.id}">${escola.nome}</option>`;
        });

        // Carregar turmas
        filtroTurma.innerHTML = '<option value="">Todas as turmas</option>';
        escolasParaMostrar.forEach(escola => {
            escola.turmas.forEach(turma => {
                filtroTurma.innerHTML += `<option value="${turma.id}">${escola.nome} - ${turma.nome}</option>`;
            });
        });
    }

    aplicarFiltros() {
        this.calcularEstatisticas();
        this.gerarRanking();
    }

    calcularEstatisticas() {
        const estudantes = this.obterTodosEstudantes();
        const pontuacoes = estudantes.map(est => this.calcularPontuacaoTotal(est));
        
        const totalEstudantes = estudantes.length;
        const mediaGeral = pontuacoes.length > 0 ? (pontuacoes.reduce((a, b) => a + b, 0) / pontuacoes.length).toFixed(1) : 0;
        const maiorPontuacao = pontuacoes.length > 0 ? Math.max(...pontuacoes) : 0;
        const menorPontuacao = pontuacoes.length > 0 ? Math.min(...pontuacoes) : 0;

        document.getElementById('totalEstudantes').textContent = totalEstudantes;
        document.getElementById('mediaGeral').textContent = mediaGeral;
        document.getElementById('maiorPontuacao').textContent = maiorPontuacao;
        document.getElementById('menorPontuacao').textContent = menorPontuacao;
    }

    obterTodosEstudantes() {
        const estudantes = [];
        
        // Filtrar dados por usuário (admin vê tudo, professor vê apenas seus dados)
        let escolasParaMostrar = this.dados.escolas;
        
        if (this.usuarioLogado && this.usuarioLogado.tipo !== 'admin') {
            // Para professores, mostrar apenas suas próprias escolas
            escolasParaMostrar = this.dados.escolas.filter(escola => 
                escola.professorId === this.usuarioLogado.id
            );
        }
        
        escolasParaMostrar.forEach(escola => {
            escola.turmas.forEach(turma => {
                turma.estudantes.forEach(estudante => {
                    estudantes.push({
                        ...estudante,
                        escola: escola.nome,
                        turma: turma.nome,
                        escolaId: escola.id,
                        turmaId: turma.id
                    });
                });
            });
        });
        return estudantes;
    }

    calcularPontuacaoTotal(estudante) {
        if (!estudante.pontuacoes) return 0;
        return Object.values(estudante.pontuacoes).reduce((total, valor) => total + (valor || 0), 0);
    }

    gerarRanking() {
        const estudantes = this.obterTodosEstudantes();
        const filtroEscola = document.getElementById('filtroEscola').value;
        const filtroTurma = document.getElementById('filtroTurma').value;
        const ordenacao = document.getElementById('filtroOrdenacao').value;

        // Aplicar filtros
        let estudantesFiltrados = estudantes;
        
        if (filtroEscola) {
            estudantesFiltrados = estudantesFiltrados.filter(est => est.escolaId == filtroEscola);
        }
        
        if (filtroTurma) {
            estudantesFiltrados = estudantesFiltrados.filter(est => est.turmaId == filtroTurma);
        }

        // Ordenar
        estudantesFiltrados.sort((a, b) => {
            const pontuacaoA = this.calcularPontuacaoTotal(a);
            const pontuacaoB = this.calcularPontuacaoTotal(b);
            
            switch (ordenacao) {
                case 'nome':
                    return a.nome.localeCompare(b.nome);
                case 'escola':
                    return a.escola.localeCompare(b.escola);
                case 'turma':
                    return a.turma.localeCompare(b.turma);
                default:
                    return pontuacaoB - pontuacaoA;
            }
        });

        // Gerar HTML do ranking
        const rankingLista = document.getElementById('rankingLista');
        let html = '';

        estudantesFiltrados.forEach((estudante, index) => {
            const pontuacao = this.calcularPontuacaoTotal(estudante);
            const patente = this.calcularPatente(pontuacao);
            const posicao = index + 1;
            
            let posicaoClass = '';
            if (posicao === 1) posicaoClass = 'ouro';
            else if (posicao === 2) posicaoClass = 'prata';
            else if (posicao === 3) posicaoClass = 'bronze';

            html += `
                <div class="ranking-item">
                    <div class="posicao ${posicaoClass}">${posicao}</div>
                    <div class="estudante">${estudante.nome}</div>
                    <div class="escola">${estudante.escola}</div>
                    <div class="turma">${estudante.turma}</div>
                    <div class="pontuacao">${pontuacao}</div>
                    <div class="patente ${patente.toLowerCase()}">${patente}</div>
                </div>
            `;
        });

        rankingLista.innerHTML = html;
    }

    calcularPatente(pontuacao) {
        if (pontuacao >= 351) return 'SSS';
        if (pontuacao >= 251) return 'SS';
        if (pontuacao >= 201) return 'S';
        if (pontuacao >= 151) return 'A';
        if (pontuacao >= 101) return 'B';
        if (pontuacao >= 51) return 'C';
        return 'D';
    }

    gerarGraficos() {
        // Por enquanto, mostrar mensagem de que os gráficos serão implementados
        document.getElementById('graficoDistribuicao').innerHTML = 
            '<p>Gráfico de distribuição será implementado em breve</p>';
        document.getElementById('graficoTop10').innerHTML = 
            '<p>Gráfico do Top 10 será implementado em breve</p>';
    }

    exportarRelatorio(formato) {
        if (formato === 'pdf') {
            this.mostrarMensagem('Exportação para PDF será implementada em breve', 'info');
        } else if (formato === 'excel') {
            this.mostrarMensagem('Exportação para Excel será implementada em breve', 'info');
        }
    }

    imprimirRelatorio() {
        window.print();
    }

    gerarLinkPublico() {
        // Verificar se há dados para compartilhar
        if (!this.dados.escolas || this.dados.escolas.length === 0) {
            this.mostrarMensagem('Nenhum dado disponível para compartilhar!', 'error');
            return;
        }

        // Gerar ID único para o link
        const linkId = 'public_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        // Salvar dados públicos no localStorage
        const dadosPublicos = {
            id: linkId,
            dados: this.dados,
            dataCriacao: new Date().toISOString(),
            criadoPor: this.usuarioLogado ? this.usuarioLogado.nome : 'Sistema'
        };
        
        localStorage.setItem('dadosPublicos_' + linkId, JSON.stringify(dadosPublicos));
        
        // Gerar URL pública
        let urlPublica;
        if (window.location.protocol === 'file:') {
            // Para arquivos locais
            urlPublica = 'public.html?id=' + linkId;
        } else {
            // Para servidor web
            urlPublica = window.location.origin + '/public.html?id=' + linkId;
        }
        
        // Mostrar modal com o link
        this.mostrarModalLinkPublico(urlPublica, linkId);
    }

    mostrarModalLinkPublico(url, linkId) {
        // Criar modal
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>🔗 Link Público Gerado</h3>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
                </div>
                <div class="modal-body">
                    <p><strong>Link para visualização pública:</strong></p>
                    <div class="link-container">
                        <input type="text" id="linkPublico" value="${url}" readonly>
                        <button onclick="sistemaEscolar.copiarLink()" class="btn btn-primary">
                            📋 Copiar
                        </button>
                    </div>
                    <div class="link-info">
                        <p><strong>ID do Link:</strong> ${linkId}</p>
                        <p><em>Este link permite visualizar os dados sem necessidade de login.</em></p>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">
                        Fechar
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    copiarLink() {
        const linkInput = document.getElementById('linkPublico');
        linkInput.select();
        linkInput.setSelectionRange(0, 99999); // Para mobile
        
        try {
            document.execCommand('copy');
            this.mostrarMensagem('Link copiado para a área de transferência!', 'success');
        } catch (err) {
            // Fallback para navegadores modernos
            navigator.clipboard.writeText(linkInput.value).then(() => {
                this.mostrarMensagem('Link copiado para a área de transferência!', 'success');
            }).catch(() => {
                this.mostrarMensagem('Erro ao copiar link. Selecione e copie manualmente.', 'error');
            });
        }
    }

    // Funções de Autenticação
    async fazerLogin() {
        const usuario = document.getElementById('loginUsuario').value.trim();
        const senha = document.getElementById('loginSenha').value;

        // Verificar admin
        if (usuario === '01099080150' && senha === 'brasilia85') {
            this.usuarioLogado = {
                id: 'admin',
                nome: 'Administrador',
                cpf: '01099080150',
                email: 'admin@sistema.com',
                tipo: 'admin',
                escola: 'Todas'
            };
            this.salvarSessao();
            
            // Carregar dados globais do admin
            try {
                await this.carregarDadosFirebase();
                this.mostrarSistema();
                
                // Mostrar mensagem após um pequeno delay para garantir que o sistema foi exibido
                setTimeout(() => {
                    this.mostrarMensagem('Login realizado com sucesso!', 'success');
                }, 100);
            } catch (error) {
                console.error('Erro ao carregar dados do admin:', error);
                this.mostrarSistema();
                setTimeout(() => {
                    this.mostrarMensagem('Login realizado com sucesso!', 'success');
                }, 100);
            }
            return;
        }

        // Verificar usuários cadastrados
        const usuarioEncontrado = this.usuarios.find(u => 
            (u.cpf === usuario || u.email === usuario) && u.senha === senha
        );

        if (usuarioEncontrado) {
            this.usuarioLogado = usuarioEncontrado;
            this.salvarSessao();
            
            // Carregar dados específicos do usuário
            try {
                await this.carregarDadosFirebase();
                this.mostrarSistema();
                
                // Mostrar mensagem após um pequeno delay para garantir que o sistema foi exibido
                setTimeout(() => {
                    this.mostrarMensagem(`Bem-vindo, ${usuarioEncontrado.nome}!`, 'success');
                }, 100);
            } catch (error) {
                console.error('Erro ao carregar dados do usuário:', error);
                this.mostrarSistema();
                setTimeout(() => {
                    this.mostrarMensagem(`Bem-vindo, ${usuarioEncontrado.nome}!`, 'success');
                }, 100);
            }
        } else {
            this.mostrarMensagem('Usuário ou senha incorretos!', 'error');
        }
    }

    fazerLogout() {
        console.log('Função fazerLogout chamada');
        
        if (confirm('Tem certeza que deseja sair do sistema?')) {
            console.log('Usuário confirmou logout');
            
            // Limpar dados de sessão
            localStorage.removeItem('usuarioLogado');
            this.usuarioLogado = null;
            console.log('Dados de sessão limpos');
            
            // Forçar exibição da tela de login
            const loginScreen = document.getElementById('loginScreen');
            const mainApp = document.getElementById('mainApp');
            
            console.log('Elementos encontrados:', {
                loginScreen: !!loginScreen,
                mainApp: !!mainApp
            });
            
            if (loginScreen) {
                loginScreen.style.display = 'flex';
                loginScreen.style.visibility = 'visible';
                loginScreen.style.opacity = '1';
                loginScreen.classList.remove('hidden');
                console.log('Tela de login forçada');
            }
            
            if (mainApp) {
                mainApp.style.display = 'none';
                mainApp.style.visibility = 'hidden';
                console.log('Aplicação principal ocultada');
            }
            
            // Limpar formulário
            const loginForm = document.getElementById('loginForm');
            if (loginForm) {
                loginForm.reset();
                console.log('Formulário de login limpo');
            }
            
            // Verificar se funcionou
            setTimeout(() => {
                console.log('Verificação pós-logout:');
                console.log('- loginScreen display:', loginScreen?.style.display);
                console.log('- mainApp display:', mainApp?.style.display);
            }, 100);
            
            this.mostrarMensagem('Logout realizado com sucesso!', 'success');
        } else {
            console.log('Usuário cancelou logout');
        }
    }

    salvarSessao() {
        localStorage.setItem('usuarioLogado', JSON.stringify(this.usuarioLogado));
    }

    carregarUsuarios() {
        // Esta função agora é chamada apenas como fallback
        const usuariosSalvos = localStorage.getItem('usuariosSistema');
        if (usuariosSalvos) {
            this.usuarios = JSON.parse(usuariosSalvos);
        } else {
            // Criar usuário admin padrão
            this.usuarios = [
                {
                    id: 'admin',
                    nome: 'Administrador',
                    cpf: '01099080150',
                    email: 'admin@sistema.com',
                    senha: 'brasilia85',
                    tipo: 'admin',
                    escola: 'Todas'
                }
            ];
            this.salvarUsuarios();
        }
    }

    async salvarUsuarios() {
        try {
            if (this.db) {
                await this.salvarUsuariosFirebase();
            } else {
                localStorage.setItem('usuariosSistema', JSON.stringify(this.usuarios));
            }
        } catch (error) {
            console.error('Erro ao salvar usuários:', error);
            // Fallback para localStorage
            localStorage.setItem('usuariosSistema', JSON.stringify(this.usuarios));
        }
    }

    // Funções de Gerenciamento de Usuários
    mostrarFormularioUsuario() {
        document.getElementById('formularioUsuario').style.display = 'block';
        // Campo escola removido - usuários normais criam suas próprias escolas
        this.limparFormularioUsuario();
    }

    cancelarFormularioUsuario() {
        document.getElementById('formularioUsuario').style.display = 'none';
        this.limparFormularioUsuario();
    }

    limparFormularioUsuario() {
        document.getElementById('usuarioForm').reset();
        document.getElementById('usuarioSenha').placeholder = 'Deixe em branco para manter atual';
    }

    // Função removida - campo escola não é mais necessário para usuários normais

    salvarUsuario() {
        const formData = new FormData(document.getElementById('usuarioForm'));
        const dadosUsuario = {
            nome: formData.get('nome'),
            cpf: formData.get('cpf'),
            email: formData.get('email'),
            tipo: formData.get('tipo'),
            senha: formData.get('senha') || '123456' // Senha padrão
        };

        // Verificar se CPF já existe
        const cpfExistente = this.usuarios.find(u => u.cpf === dadosUsuario.cpf);
        if (cpfExistente) {
            this.mostrarMensagem('CPF já cadastrado!', 'error');
            return;
        }

        // Verificar se email já existe
        const emailExistente = this.usuarios.find(u => u.email === dadosUsuario.email);
        if (emailExistente) {
            this.mostrarMensagem('E-mail já cadastrado!', 'error');
            return;
        }

        // Criar novo usuário
        const novoUsuario = {
            id: Date.now(),
            ...dadosUsuario,
            senha: dadosUsuario.senha
        };

        this.usuarios.push(novoUsuario);
        this.salvarUsuarios();
        this.carregarUsuarios();
        this.cancelarFormularioUsuario();
        this.mostrarMensagem('Usuário cadastrado com sucesso!', 'success');
    }

    carregarUsuarios() {
        const container = document.getElementById('listaUsuarios');
        let html = '';

        this.usuarios.forEach(usuario => {
            if (usuario.tipo !== 'admin') { // Não mostrar admin na lista
                const escolaNome = usuario.escola === 'Todas' ? 'Todas' : 
                    this.dados.escolas.find(e => e.id == usuario.escola)?.nome || 'Não definida';
                
                html += `
                    <div class="usuario-item">
                        <div class="usuario-nome">${usuario.nome}</div>
                        <div class="usuario-cpf">${usuario.cpf}</div>
                        <div class="usuario-email">${usuario.email}</div>
                        <div class="usuario-tipo tipo-${usuario.tipo}">${usuario.tipo}</div>
                        <div class="usuario-escola">${escolaNome}</div>
                        <div class="usuario-acoes">
                            <button class="btn-edit" onclick="sistemaEscolar.editarUsuario('${usuario.id}')">Editar</button>
                            <button class="btn-reset" onclick="sistemaEscolar.resetarSenha('${usuario.id}')">Resetar Senha</button>
                            <button class="btn-delete" onclick="sistemaEscolar.excluirUsuario('${usuario.id}')">Excluir</button>
                        </div>
                    </div>
                `;
            }
        });

        container.innerHTML = html;
    }

    editarUsuario(usuarioId) {
        const usuario = this.usuarios.find(u => u.id == usuarioId);
        if (usuario) {
            document.getElementById('usuarioNome').value = usuario.nome;
            document.getElementById('usuarioCpf').value = usuario.cpf;
            document.getElementById('usuarioEmail').value = usuario.email;
            document.getElementById('usuarioTipo').value = usuario.tipo;
            // Campo escola removido - usuários normais criam suas próprias escolas
            document.getElementById('usuarioSenha').placeholder = 'Digite nova senha ou deixe em branco';
            
            this.usuarioEditando = usuarioId;
            this.mostrarFormularioUsuario();
        }
    }

    resetarSenha(usuarioId) {
        const usuario = this.usuarios.find(u => u.id == usuarioId);
        if (usuario) {
            usuario.senha = '123456';
            this.salvarUsuarios();
            this.carregarUsuarios();
            this.mostrarMensagem(`Senha resetada para: 123456`, 'success');
        }
    }

    excluirUsuario(usuarioId) {
        const usuario = this.usuarios.find(u => u.id == usuarioId);
        if (usuario && confirm(`Tem certeza que deseja excluir o usuário ${usuario.nome}?`)) {
            this.usuarios = this.usuarios.filter(u => u.id != usuarioId);
            this.salvarUsuarios();
            this.carregarUsuarios();
            this.mostrarMensagem('Usuário excluído com sucesso!', 'success');
        }
    }

    async atualizarEstatisticasAdmin() {
        const totalUsuarios = this.usuarios.filter(u => u.tipo !== 'admin').length;
        
        // Para admin, carregar dados globais
        if (this.usuarioLogado && this.usuarioLogado.tipo === 'admin') {
            try {
                await this.carregarDadosFirebase();
            } catch (error) {
                console.error('Erro ao carregar dados globais:', error);
            }
        }
        
        const totalEscolas = this.dados.escolas.length;
        const totalTurmas = this.dados.escolas.reduce((total, escola) => total + escola.turmas.length, 0);
        const totalEstudantes = this.dados.escolas.reduce((total, escola) => 
            total + escola.turmas.reduce((totalTurma, turma) => totalTurma + turma.estudantes.length, 0), 0);

        document.getElementById('totalUsuarios').textContent = totalUsuarios;
        document.getElementById('totalEscolas').textContent = totalEscolas;
        document.getElementById('totalTurmas').textContent = totalTurmas;
        document.getElementById('totalEstudantes').textContent = totalEstudantes;
    }

    exportarDados() {
        const dados = {
            usuarios: this.usuarios,
            dados: this.dados,
            dataExportacao: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `backup-sistema-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.mostrarMensagem('Dados exportados com sucesso!', 'success');
    }

    // Funções para alterar senha do próprio usuário
    mostrarAlterarSenha() {
        document.getElementById('alterarSenhaSection').style.display = 'block';
        document.getElementById('alterarSenhaForm').reset();
    }

    cancelarAlterarSenha() {
        document.getElementById('alterarSenhaSection').style.display = 'none';
        document.getElementById('alterarSenhaForm').reset();
    }

    alterarSenha() {
        const senhaAtual = document.getElementById('senhaAtual').value;
        const novaSenha = document.getElementById('novaSenha').value;
        const confirmarSenha = document.getElementById('confirmarSenha').value;

        // Verificar se a senha atual está correta
        if (senhaAtual !== this.usuarioLogado.senha) {
            this.mostrarMensagem('Senha atual incorreta!', 'error');
            return;
        }

        // Verificar se as novas senhas coincidem
        if (novaSenha !== confirmarSenha) {
            this.mostrarMensagem('As novas senhas não coincidem!', 'error');
            return;
        }

        // Verificar se a nova senha é diferente da atual
        if (novaSenha === senhaAtual) {
            this.mostrarMensagem('A nova senha deve ser diferente da atual!', 'error');
            return;
        }

        // Verificar se a nova senha tem pelo menos 6 caracteres
        if (novaSenha.length < 6) {
            this.mostrarMensagem('A nova senha deve ter pelo menos 6 caracteres!', 'error');
            return;
        }

        // Atualizar a senha do usuário logado
        this.usuarioLogado.senha = novaSenha;

        // Atualizar na lista de usuários
        const usuarioIndex = this.usuarios.findIndex(u => u.id === this.usuarioLogado.id);
        if (usuarioIndex !== -1) {
            this.usuarios[usuarioIndex].senha = novaSenha;
        }

        // Salvar no localStorage e Firebase
        this.salvarUsuarios();
        this.salvarSessao();

        // Ocultar o formulário
        this.cancelarAlterarSenha();

        this.mostrarMensagem('Senha alterada com sucesso!', 'success');
    }

    // Funções para trocar senha na tela de login
    mostrarTrocarSenha() {
        console.log('Função mostrarTrocarSenha chamada');
        const modal = document.getElementById('modalTrocarSenha');
        console.log('Modal encontrado:', modal);
        if (modal) {
            modal.style.display = 'flex';
            document.getElementById('formTrocarSenha').reset();
            console.log('Modal exibido');
        } else {
            console.error('Modal não encontrado!');
        }
    }

    fecharTrocarSenha() {
        document.getElementById('modalTrocarSenha').style.display = 'none';
        document.getElementById('formTrocarSenha').reset();
    }

    trocarSenha() {
        const login = document.getElementById('trocarLogin').value.trim();
        const senhaAtual = document.getElementById('trocarSenhaAtual').value;
        const novaSenha = document.getElementById('trocarNovaSenha').value;
        const confirmarSenha = document.getElementById('trocarConfirmarSenha').value;

        // Verificar se o usuário existe
        const usuario = this.usuarios.find(u => 
            (u.cpf === login || u.email === login)
        );

        if (!usuario) {
            this.mostrarMensagem('Usuário não encontrado!', 'error');
            return;
        }

        // Verificar se a senha atual está correta
        if (senhaAtual !== usuario.senha) {
            this.mostrarMensagem('Senha atual incorreta!', 'error');
            return;
        }

        // Verificar se as novas senhas coincidem
        if (novaSenha !== confirmarSenha) {
            this.mostrarMensagem('As novas senhas não coincidem!', 'error');
            return;
        }

        // Verificar se a nova senha é diferente da atual
        if (novaSenha === senhaAtual) {
            this.mostrarMensagem('A nova senha deve ser diferente da atual!', 'error');
            return;
        }

        // Verificar se a nova senha tem pelo menos 6 caracteres
        if (novaSenha.length < 6) {
            this.mostrarMensagem('A nova senha deve ter pelo menos 6 caracteres!', 'error');
            return;
        }

        // Atualizar a senha do usuário
        usuario.senha = novaSenha;

        // Salvar no localStorage e Firebase
        this.salvarUsuarios();

        // Fechar o modal
        this.fecharTrocarSenha();

        this.mostrarMensagem('Senha alterada com sucesso! Agora você pode fazer login com a nova senha.', 'success');
    }

    limparDados() {
        if (confirm('ATENÇÃO: Esta ação irá apagar TODOS os dados do sistema. Tem certeza?')) {
            localStorage.clear();
            this.mostrarMensagem('Todos os dados foram removidos!', 'info');
            setTimeout(() => {
                location.reload();
            }, 2000);
        }
    }


    mostrarMensagem(mensagem, tipo = 'info') {
        // Criar elemento de mensagem
        const mensagemEl = document.createElement('div');
        mensagemEl.className = `mensagem mensagem-${tipo}`;
        mensagemEl.textContent = mensagem;
        
        let backgroundColor = '#3498db';
        if (tipo === 'success') backgroundColor = '#27ae60';
        if (tipo === 'error') backgroundColor = '#e74c3c';
        if (tipo === 'info') backgroundColor = '#3498db';
        
        mensagemEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${backgroundColor};
            color: white;
            border-radius: 6px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(mensagemEl);

        // Remover após 3 segundos
        setTimeout(() => {
            mensagemEl.remove();
        }, 3000);
    }

    limparFormulario() {
        document.getElementById('cadastroForm').reset();
        this.estudantesTemporarios = [];
        this.atualizarListaEstudantes();
    }

    adicionarEstudante() {
        const nomeEstudante = document.getElementById('estudanteNome').value.trim();
        
        if (!nomeEstudante) {
            this.mostrarMensagem('Por favor, digite o nome do estudante', 'error');
            return;
        }

        // Verificar se já existe
        const existe = this.estudantesTemporarios.some(estudante => 
            estudante.nome.toLowerCase() === nomeEstudante.toLowerCase()
        );

        if (existe) {
            this.mostrarMensagem('Este estudante já foi adicionado', 'error');
            return;
        }

        // Adicionar à lista temporária
        this.estudantesTemporarios.push({
            id: Date.now() + Math.random(),
            nome: nomeEstudante
        });

        // Limpar campo
        document.getElementById('estudanteNome').value = '';
        
        // Atualizar lista
        this.atualizarListaEstudantes();
        
        this.mostrarMensagem('Estudante adicionado!', 'success');
    }

    removerEstudante(id) {
        this.estudantesTemporarios = this.estudantesTemporarios.filter(estudante => estudante.id !== id);
        this.atualizarListaEstudantes();
    }

    atualizarListaEstudantes() {
        const container = document.getElementById('listaEstudantes');
        
        if (this.estudantesTemporarios.length === 0) {
            container.innerHTML = '<p style="color: #7f8c8d; text-align: center; padding: 20px;">Nenhum estudante adicionado</p>';
            return;
        }

        container.innerHTML = this.estudantesTemporarios.map(estudante => `
            <div class="estudante-lista-item">
                <div class="estudante-lista-nome">${estudante.nome}</div>
                <button class="btn-remove" onclick="sistemaEscolar.removerEstudante(${estudante.id})">
                    × Remover
                </button>
            </div>
        `).join('');
    }
}

// Função global para limpar formulário
function limparFormulario() {
    sistemaEscolar.limparFormulario();
}

// Função global para adicionar estudante
function adicionarEstudante() {
    sistemaEscolar.adicionarEstudante();
}

// Função global para adicionar novo estudante na turma
function adicionarNovoEstudante() {
    sistemaEscolar.adicionarNovoEstudante();
}

// Função global para salvar estudantes da turma
async function salvarEstudantesTurma() {
    await sistemaEscolar.salvarEstudantesTurma();
}

// Função global para cancelar gerenciamento
function cancelarGerenciamento() {
    sistemaEscolar.cancelarGerenciamento();
}

// Função global para salvar pontuações
function salvarPontuacoes() {
    sistemaEscolar.salvarPontuacoes();
}


// Função de debug para verificar login
function debugLogin() {
    console.log('Estado do login:');
    console.log('- loginScreen display:', document.getElementById('loginScreen').style.display);
    console.log('- mainApp display:', document.getElementById('mainApp').style.display);
    console.log('- usuarioLogado:', sistemaEscolar.usuarioLogado);
    console.log('- localStorage usuarioLogado:', localStorage.getItem('usuarioLogado'));
}

// Função para forçar logout
function forcarLogout() {
    console.log('Forçando logout...');
    localStorage.clear();
    window.location.reload();
}

// Função para testar logout
function testarLogout() {
    console.log('Testando logout...');
    console.log('Estado atual:');
    console.log('- loginScreen display:', document.getElementById('loginScreen').style.display);
    console.log('- mainApp display:', document.getElementById('mainApp').style.display);
    console.log('- usuarioLogado:', sistemaEscolar.usuarioLogado);
    console.log('- localStorage usuarioLogado:', localStorage.getItem('usuarioLogado'));
    
    // Simular logout
    localStorage.removeItem('usuarioLogado');
    sistemaEscolar.usuarioLogado = null;
    
    // Forçar tela de login
    const loginScreen = document.getElementById('loginScreen');
    const mainApp = document.getElementById('mainApp');
    
    if (loginScreen) {
        loginScreen.style.display = 'flex';
        loginScreen.style.visibility = 'visible';
        loginScreen.style.opacity = '1';
        loginScreen.classList.remove('hidden');
        console.log('Tela de login forçada');
    }
    
    if (mainApp) {
        mainApp.style.display = 'none';
        mainApp.style.visibility = 'hidden';
        console.log('Aplicação principal ocultada');
    }
    
    // Verificar se funcionou
    setTimeout(() => {
        console.log('Estado após teste:');
        console.log('- loginScreen display:', document.getElementById('loginScreen').style.display);
        console.log('- mainApp display:', document.getElementById('mainApp').style.display);
    }, 100);
}

// Função para testar logout direto (sem confirmação)
function testarLogoutDireto() {
    console.log('Testando logout direto...');
    
    // Limpar dados
    localStorage.removeItem('usuarioLogado');
    if (sistemaEscolar) {
        sistemaEscolar.usuarioLogado = null;
    }
    
    // Forçar tela de login
    const loginScreen = document.getElementById('loginScreen');
    const mainApp = document.getElementById('mainApp');
    
    if (loginScreen) {
        loginScreen.style.display = 'flex';
        loginScreen.style.visibility = 'visible';
        loginScreen.style.opacity = '1';
        loginScreen.classList.remove('hidden');
        console.log('✅ Tela de login forçada');
    } else {
        console.error('❌ loginScreen não encontrado');
    }
    
    if (mainApp) {
        mainApp.style.display = 'none';
        mainApp.style.visibility = 'hidden';
        console.log('✅ Aplicação principal ocultada');
    } else {
        console.error('❌ mainApp não encontrado');
    }
    
    // Verificar resultado
    setTimeout(() => {
        const loginVisible = loginScreen && loginScreen.style.display === 'flex';
        const mainHidden = mainApp && mainApp.style.display === 'none';
        
        console.log('Resultado do teste:');
        console.log('- Login visível:', loginVisible);
        console.log('- Main oculto:', mainHidden);
        
        if (loginVisible && mainHidden) {
            console.log('✅ Logout funcionou!');
        } else {
            console.log('❌ Logout falhou!');
        }
    }, 200);
}

// Função para simular clique no menu Sair
function simularCliqueSair() {
    console.log('Simulando clique no menu Sair...');
    
    // Encontrar o item de menu "Sair"
    const menuSair = document.querySelector('[data-tab="logout"]');
    if (menuSair) {
        console.log('Menu Sair encontrado, simulando clique...');
        menuSair.click();
    } else {
        console.error('Menu Sair não encontrado!');
    }
}

// Função para diagnosticar problema
function diagnosticarProblema() {
    console.log('=== DIAGNÓSTICO DO SISTEMA ===');
    console.log('1. Elementos DOM:');
    console.log('- loginScreen existe:', !!document.getElementById('loginScreen'));
    console.log('- mainApp existe:', !!document.getElementById('mainApp'));
    console.log('- loginForm existe:', !!document.getElementById('loginForm'));
    
    console.log('2. Estilos atuais:');
    const loginScreen = document.getElementById('loginScreen');
    const mainApp = document.getElementById('mainApp');
    
    if (loginScreen) {
        console.log('- loginScreen display:', loginScreen.style.display);
        console.log('- loginScreen visibility:', loginScreen.style.visibility);
        console.log('- loginScreen opacity:', loginScreen.style.opacity);
        console.log('- loginScreen classes:', loginScreen.className);
    }
    
    if (mainApp) {
        console.log('- mainApp display:', mainApp.style.display);
        console.log('- mainApp visibility:', mainApp.style.visibility);
    }
    
    console.log('3. Estado do sistema:');
    console.log('- usuarioLogado:', sistemaEscolar.usuarioLogado);
    console.log('- localStorage usuarioLogado:', localStorage.getItem('usuarioLogado'));
    
    console.log('4. Teste de visibilidade:');
    if (loginScreen) {
        const rect = loginScreen.getBoundingClientRect();
        console.log('- loginScreen position:', rect);
        console.log('- loginScreen visible:', rect.width > 0 && rect.height > 0);
    }
}

// Inicializar sistema quando a página carregar
let sistemaEscolar;
document.addEventListener('DOMContentLoaded', () => {
    sistemaEscolar = new SistemaEscolar();
    window.sistemaEscolar = sistemaEscolar; // Expor globalmente
    console.log('SistemaEscolar inicializado:', window.sistemaEscolar);
});

// Adicionar animação CSS para mensagens
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
