class VehicleManagerStatic {
    constructor() {
        this.storageKey = 'vehicles_data';
        this.currentVehicleId = null;
        this.init();
    }

    init() {
        this.initializeData();
        this.setupEventListeners();
        this.loadStatistics();
        this.loadVehicles();
    }

    // Inicializar dados mock no localStorage
    initializeData() {
        if (!localStorage.getItem(this.storageKey)) {
            const mockData = [
                {
                    id: 1,
                    marca: 'Toyota',
                    modelo: 'Corolla',
                    ano: 2020,
                    placa: 'ABC-1234',
                    cor: 'Prata',
                    proprietario: 'João Silva',
                    documentos: {
                        licenciamento: true,
                        seguro: true,
                        ipva: true,
                        multas: []
                    },
                    status: 'REGULAR'
                },
                {
                    id: 2,
                    marca: 'Honda',
                    modelo: 'Civic',
                    ano: 2019,
                    placa: 'DEF-5678',
                    cor: 'Preto',
                    proprietario: 'Maria Santos',
                    documentos: {
                        licenciamento: true,
                        seguro: false,
                        ipva: true,
                        multas: [
                            {
                                id: 1,
                                descricao: 'Excesso de velocidade',
                                valor: 195.23,
                                data: '2024-10-01'
                            }
                        ]
                    },
                    status: 'IRREGULAR'
                },
                {
                    id: 3,
                    marca: 'Volkswagen',
                    modelo: 'Golf',
                    ano: 2021,
                    placa: 'GHI-9012',
                    cor: 'Branco',
                    proprietario: 'Pedro Costa',
                    documentos: {
                        licenciamento: false,
                        seguro: true,
                        ipva: false,
                        multas: []
                    },
                    status: 'IRREGULAR'
                }
            ];
            
            localStorage.setItem(this.storageKey, JSON.stringify(mockData));
        }
    }

    // Obter dados do localStorage
    getData() {
        return JSON.parse(localStorage.getItem(this.storageKey) || '[]');
    }

    // Salvar dados no localStorage
    saveData(data) {
        localStorage.setItem(this.storageKey, JSON.stringify(data));
    }

    // Calcular status do veículo
    calculateStatus(vehicle) {
        const documentosOk = vehicle.documentos.licenciamento && 
                           vehicle.documentos.seguro && 
                           vehicle.documentos.ipva;
        
        const semMultasPendentes = vehicle.documentos.multas.length === 0;
        
        return (documentosOk && semMultasPendentes) ? 'REGULAR' : 'IRREGULAR';
    }

    // Obter problemas do veículo
    getProblemas(vehicle) {
        if (vehicle.status === 'REGULAR') {
            return null;
        }

        const problemas = [];
        
        if (!vehicle.documentos.licenciamento) {
            problemas.push('Licenciamento em atraso');
        }
        
        if (!vehicle.documentos.seguro) {
            problemas.push('Seguro obrigatório em atraso');
        }
        
        if (!vehicle.documentos.ipva) {
            problemas.push('IPVA em atraso');
        }
        
        if (vehicle.documentos.multas.length > 0) {
            problemas.push(`${vehicle.documentos.multas.length} multa(s) pendente(s)`);
        }

        return problemas;
    }

    setupEventListeners() {
        // Formulário de veículo
        document.getElementById('vehicleForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createVehicle();
        });

        // Filtros
        document.getElementById('applyFilters').addEventListener('click', () => {
            this.loadVehicles();
        });

        document.getElementById('clearFilters').addEventListener('click', () => {
            document.getElementById('statusFilter').value = '';
            document.getElementById('proprietarioFilter').value = '';
            this.loadVehicles();
        });

        // Modais
        this.setupModals();
    }

    setupModals() {
        // Fechar modais
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });

        // Fechar modal clicando fora
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });

        // Formulário de documentos
        document.getElementById('documentsForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateDocuments();
        });

        // Formulário de multa
        document.getElementById('fineForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addFine();
        });
    }

    loadStatistics() {
        const vehicles = this.getData();
        const totalVehicles = vehicles.length;
        const regularVehicles = vehicles.filter(v => v.status === 'REGULAR').length;
        const irregularVehicles = vehicles.filter(v => v.status === 'IRREGULAR').length;
        const totalFines = vehicles.reduce((total, v) => total + v.documentos.multas.length, 0);

        document.getElementById('totalVehicles').textContent = totalVehicles;
        document.getElementById('regularVehicles').textContent = regularVehicles;
        document.getElementById('irregularVehicles').textContent = irregularVehicles;
        document.getElementById('regularityPercentage').textContent = 
            totalVehicles > 0 ? `${((regularVehicles / totalVehicles) * 100).toFixed(1)}%` : '0%';
    }

    loadVehicles() {
        let vehicles = this.getData();
        
        // Aplicar filtros
        const statusFilter = document.getElementById('statusFilter').value;
        const proprietarioFilter = document.getElementById('proprietarioFilter').value.toLowerCase();

        if (statusFilter) {
            vehicles = vehicles.filter(v => v.status === statusFilter);
        }

        if (proprietarioFilter) {
            vehicles = vehicles.filter(v => 
                v.proprietario.toLowerCase().includes(proprietarioFilter)
            );
        }

        this.renderVehicles(vehicles);
    }

    renderVehicles(vehicles) {
        const container = document.getElementById('vehiclesList');
        
        if (vehicles.length === 0) {
            container.innerHTML = '<p class="no-vehicles">Nenhum veículo encontrado.</p>';
            return;
        }

        container.innerHTML = vehicles.map(vehicle => `
            <div class="vehicle-card ${vehicle.status.toLowerCase()}">
                <div class="vehicle-header">
                    <h3>${vehicle.marca} ${vehicle.modelo}</h3>
                    <span class="status ${vehicle.status.toLowerCase()}">${vehicle.status}</span>
                </div>
                <div class="vehicle-info">
                    <p><strong>Ano:</strong> ${vehicle.ano}</p>
                    <p><strong>Placa:</strong> ${vehicle.placa}</p>
                    <p><strong>Cor:</strong> ${vehicle.cor || 'Não informada'}</p>
                    <p><strong>Proprietário:</strong> ${vehicle.proprietario}</p>
                </div>
                
                ${vehicle.status === 'IRREGULAR' ? `
                    <div class="problems">
                        <h4>Problemas:</h4>
                        <ul>
                            ${this.getProblemas(vehicle).map(problema => 
                                `<li>${problema}</li>`
                            ).join('')}
                        </ul>
                    </div>
                ` : ''}

                ${vehicle.documentos.multas.length > 0 ? `
                    <div class="fines">
                        <h4>Multas:</h4>
                        ${vehicle.documentos.multas.map(multa => `
                            <div class="fine-item">
                                <span>${multa.descricao} - R$ ${multa.valor.toFixed(2)}</span>
                                <button onclick="vehicleManager.payFine(${vehicle.id}, ${multa.id})" class="btn-small">Quitar</button>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}

                <div class="vehicle-actions">
                    <button onclick="vehicleManager.openDocumentsModal(${vehicle.id})" class="btn-secondary">
                        Documentos
                    </button>
                    <button onclick="vehicleManager.openFineModal(${vehicle.id})" class="btn-secondary">
                        Adicionar Multa
                    </button>
                    <button onclick="vehicleManager.deleteVehicle(${vehicle.id})" class="btn-danger">
                        Deletar
                    </button>
                </div>
            </div>
        `).join('');
    }

    createVehicle() {
        const formData = {
            marca: document.getElementById('marca').value,
            modelo: document.getElementById('modelo').value,
            ano: parseInt(document.getElementById('ano').value),
            placa: document.getElementById('placa').value,
            cor: document.getElementById('cor').value,
            proprietario: document.getElementById('proprietario').value
        };

        // Validação básica
        if (!formData.marca || !formData.modelo || !formData.ano || !formData.placa || !formData.proprietario) {
            alert('Preencha todos os campos obrigatórios!');
            return;
        }

        const vehicles = this.getData();
        
        // Verificar placa duplicada
        if (vehicles.find(v => v.placa === formData.placa)) {
            alert('Já existe um veículo com esta placa!');
            return;
        }

        // Criar novo veículo
        const newVehicle = {
            id: Math.max(0, ...vehicles.map(v => v.id)) + 1,
            ...formData,
            documentos: {
                licenciamento: false,
                seguro: false,
                ipva: false,
                multas: []
            },
            status: 'IRREGULAR'
        };

        vehicles.push(newVehicle);
        this.saveData(vehicles);

        // Limpar formulário
        document.getElementById('vehicleForm').reset();

        // Recarregar dados
        this.loadStatistics();
        this.loadVehicles();

        alert('Veículo cadastrado com sucesso!');
    }

    openDocumentsModal(vehicleId) {
        this.currentVehicleId = vehicleId;
        const vehicles = this.getData();
        const vehicle = vehicles.find(v => v.id === vehicleId);

        if (vehicle) {
            document.getElementById('licenciamento').checked = vehicle.documentos.licenciamento;
            document.getElementById('seguro').checked = vehicle.documentos.seguro;
            document.getElementById('ipva').checked = vehicle.documentos.ipva;
            
            document.getElementById('documentsModal').style.display = 'block';
        }
    }

    updateDocuments() {
        const vehicles = this.getData();
        const vehicle = vehicles.find(v => v.id === this.currentVehicleId);

        if (vehicle) {
            vehicle.documentos.licenciamento = document.getElementById('licenciamento').checked;
            vehicle.documentos.seguro = document.getElementById('seguro').checked;
            vehicle.documentos.ipva = document.getElementById('ipva').checked;
            vehicle.status = this.calculateStatus(vehicle);

            this.saveData(vehicles);
            this.loadStatistics();
            this.loadVehicles();

            document.getElementById('documentsModal').style.display = 'none';
            alert('Documentos atualizados com sucesso!');
        }
    }

    openFineModal(vehicleId) {
        this.currentVehicleId = vehicleId;
        document.getElementById('fineForm').reset();
        document.getElementById('dataMulta').value = new Date().toISOString().split('T')[0];
        document.getElementById('fineModal').style.display = 'block';
    }

    addFine() {
        const vehicles = this.getData();
        const vehicle = vehicles.find(v => v.id === this.currentVehicleId);

        if (vehicle) {
            const fine = {
                id: Date.now(),
                descricao: document.getElementById('descricaoMulta').value,
                valor: parseFloat(document.getElementById('valorMulta').value),
                data: document.getElementById('dataMulta').value
            };

            vehicle.documentos.multas.push(fine);
            vehicle.status = this.calculateStatus(vehicle);

            this.saveData(vehicles);
            this.loadStatistics();
            this.loadVehicles();

            document.getElementById('fineModal').style.display = 'none';
            alert('Multa adicionada com sucesso!');
        }
    }

    payFine(vehicleId, fineId) {
        const vehicles = this.getData();
        const vehicle = vehicles.find(v => v.id === vehicleId);

        if (vehicle) {
            vehicle.documentos.multas = vehicle.documentos.multas.filter(multa => multa.id !== fineId);
            vehicle.status = this.calculateStatus(vehicle);

            this.saveData(vehicles);
            this.loadStatistics();
            this.loadVehicles();

            alert('Multa quitada com sucesso!');
        }
    }

    deleteVehicle(vehicleId) {
        if (confirm('Tem certeza que deseja deletar este veículo?')) {
            let vehicles = this.getData();
            vehicles = vehicles.filter(v => v.id !== vehicleId);
            
            this.saveData(vehicles);
            this.loadStatistics();
            this.loadVehicles();

            alert('Veículo deletado com sucesso!');
        }
    }
}

// Inicializar quando a página carregar
const vehicleManager = new VehicleManagerStatic();