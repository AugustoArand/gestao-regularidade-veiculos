class VehicleManager {
    constructor() {
        this.baseURL = '/api';
        this.currentVehicleId = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadStatistics();
        this.loadVehicles();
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
        const documentsModal = document.getElementById('documentsModal');
        const fineModal = document.getElementById('fineModal');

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

        // Atualizar documentos
        document.getElementById('updateDocuments').addEventListener('click', () => {
            this.updateDocuments();
        });

        // Adicionar multa
        document.getElementById('fineForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addFine();
        });
    }

    async loadStatistics() {
        try {
            const response = await fetch(`${this.baseURL}/vehicles/statistics`);
            const result = await response.json();
            
            if (result.success) {
                this.updateStatisticsDisplay(result.data);
            }
        } catch (error) {
            console.error('Erro ao carregar estatísticas:', error);
        }
    }

    updateStatisticsDisplay(stats) {
        document.getElementById('totalVehicles').textContent = stats.totalVeiculos;
        document.getElementById('regularVehicles').textContent = stats.veiculosRegulares;
        document.getElementById('irregularVehicles').textContent = stats.veiculosIrregulares;
        document.getElementById('regularityPercentage').textContent = `${stats.percentualRegularidade}%`;
    }

    async loadVehicles() {
        try {
            const status = document.getElementById('statusFilter').value;
            const proprietario = document.getElementById('proprietarioFilter').value;
            
            let url = `${this.baseURL}/vehicles`;
            const params = new URLSearchParams();
            
            if (status) params.append('status', status);
            if (proprietario) params.append('proprietario', proprietario);
            
            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            const response = await fetch(url);
            const result = await response.json();
            
            if (result.success) {
                this.renderVehicles(result.data);
            }
        } catch (error) {
            console.error('Erro ao carregar veículos:', error);
            this.showError('Erro ao carregar veículos');
        }
    }

    renderVehicles(vehicles) {
        const container = document.getElementById('vehiclesList');
        
        if (vehicles.length === 0) {
            container.innerHTML = '<div class="loading">Nenhum veículo encontrado</div>';
            return;
        }

        container.innerHTML = vehicles.map(vehicle => this.createVehicleCard(vehicle)).join('');
    }

    createVehicleCard(vehicle) {
        const statusClass = vehicle.status.toLowerCase();
        const problemsHtml = vehicle.problemas && vehicle.problemas.length > 0 
            ? `<div class="problems-list">
                <h4>⚠️ Problemas encontrados:</h4>
                <ul>
                    ${vehicle.problemas.map(problema => `<li>${problema}</li>`).join('')}
                </ul>
               </div>`
            : '';

        const finesHtml = vehicle.documentos.multas.length > 0
            ? `<div class="fines-list">
                <h4>Multas Pendentes:</h4>
                ${vehicle.documentos.multas.map(multa => `
                    <div class="fine-item">
                        <div class="fine-info">
                            <strong>${multa.descricao}</strong><br>
                            <small>Data: ${multa.data}</small>
                        </div>
                        <div class="fine-value">R$ ${multa.valor.toFixed(2)}</div>
                        <button class="btn-small btn-pay-fine" onclick="vehicleManager.payFine(${vehicle.id}, ${multa.id})">
                            Quitar
                        </button>
                    </div>
                `).join('')}
               </div>`
            : '';

        return `
            <div class="vehicle-card ${statusClass}">
                <div class="vehicle-header">
                    <div class="vehicle-title">${vehicle.marca} ${vehicle.modelo}</div>
                    <span class="status-badge ${statusClass}">${vehicle.status}</span>
                </div>
                
                <div class="vehicle-info">
                    <p><strong>Placa:</strong> <span>${vehicle.placa}</span></p>
                    <p><strong>Ano:</strong> <span>${vehicle.ano}</span></p>
                    <p><strong>Cor:</strong> <span>${vehicle.cor || 'Não informado'}</span></p>
                    <p><strong>Proprietário:</strong> <span>${vehicle.proprietario}</span></p>
                </div>

                <div class="vehicle-info">
                    <p><strong>Licenciamento:</strong> <span>${vehicle.documentos.licenciamento ? '✅' : '❌'}</span></p>
                    <p><strong>Seguro:</strong> <span>${vehicle.documentos.seguro ? '✅' : '❌'}</span></p>
                    <p><strong>IPVA:</strong> <span>${vehicle.documentos.ipva ? '✅' : '❌'}</span></p>
                </div>

                ${problemsHtml}
                ${finesHtml}

                <div class="vehicle-actions">
                    <button class="btn-small btn-documents" onclick="vehicleManager.openDocumentsModal(${vehicle.id})">
                        Gerenciar Documentos
                    </button>
                    <button class="btn-small btn-fine" onclick="vehicleManager.openFineModal(${vehicle.id})">
                        Adicionar Multa
                    </button>
                    <button class="btn-small btn-delete" onclick="vehicleManager.deleteVehicle(${vehicle.id})">
                        Excluir
                    </button>
                </div>
            </div>
        `;
    }

    async createVehicle() {
        try {
            const formData = {
                marca: document.getElementById('marca').value,
                modelo: document.getElementById('modelo').value,
                ano: parseInt(document.getElementById('ano').value),
                placa: document.getElementById('placa').value,
                cor: document.getElementById('cor').value,
                proprietario: document.getElementById('proprietario').value
            };

            const response = await fetch(`${this.baseURL}/vehicles`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (result.success) {
                this.showSuccess('Veículo cadastrado com sucesso!');
                document.getElementById('vehicleForm').reset();
                this.loadVehicles();
                this.loadStatistics();
            } else {
                this.showError(result.message);
            }
        } catch (error) {
            console.error('Erro ao criar veículo:', error);
            this.showError('Erro ao cadastrar veículo');
        }
    }

    openDocumentsModal(vehicleId) {
        this.currentVehicleId = vehicleId;
        
        // Buscar dados atuais do veículo
        fetch(`${this.baseURL}/vehicles/${vehicleId}`)
            .then(response => response.json())
            .then(result => {
                if (result.success) {
                    const vehicle = result.data;
                    document.getElementById('licenciamentoCheck').checked = vehicle.documentos.licenciamento;
                    document.getElementById('seguroCheck').checked = vehicle.documentos.seguro;
                    document.getElementById('ipvaCheck').checked = vehicle.documentos.ipva;
                }
            });

        document.getElementById('documentsModal').style.display = 'block';
    }

    async updateDocuments() {
        try {
            const data = {
                licenciamento: document.getElementById('licenciamentoCheck').checked,
                seguro: document.getElementById('seguroCheck').checked,
                ipva: document.getElementById('ipvaCheck').checked
            };

            const response = await fetch(`${this.baseURL}/vehicles/${this.currentVehicleId}/documents`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                this.showSuccess('Documentos atualizados com sucesso!');
                document.getElementById('documentsModal').style.display = 'none';
                this.loadVehicles();
                this.loadStatistics();
            } else {
                this.showError(result.message);
            }
        } catch (error) {
            console.error('Erro ao atualizar documentos:', error);
            this.showError('Erro ao atualizar documentos');
        }
    }

    openFineModal(vehicleId) {
        this.currentVehicleId = vehicleId;
        document.getElementById('fineForm').reset();
        document.getElementById('fineDate').value = new Date().toISOString().split('T')[0];
        document.getElementById('fineModal').style.display = 'block';
    }

    async addFine() {
        try {
            const data = {
                descricao: document.getElementById('fineDescription').value,
                valor: parseFloat(document.getElementById('fineValue').value),
                data: document.getElementById('fineDate').value
            };

            const response = await fetch(`${this.baseURL}/vehicles/${this.currentVehicleId}/fines`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                this.showSuccess('Multa adicionada com sucesso!');
                document.getElementById('fineModal').style.display = 'none';
                this.loadVehicles();
                this.loadStatistics();
            } else {
                this.showError(result.message);
            }
        } catch (error) {
            console.error('Erro ao adicionar multa:', error);
            this.showError('Erro ao adicionar multa');
        }
    }

    async payFine(vehicleId, fineId) {
        if (!confirm('Confirma o pagamento desta multa?')) {
            return;
        }

        try {
            const response = await fetch(`${this.baseURL}/vehicles/${vehicleId}/fines/${fineId}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                this.showSuccess('Multa quitada com sucesso!');
                this.loadVehicles();
                this.loadStatistics();
            } else {
                this.showError(result.message);
            }
        } catch (error) {
            console.error('Erro ao quitar multa:', error);
            this.showError('Erro ao quitar multa');
        }
    }

    async deleteVehicle(vehicleId) {
        if (!confirm('Tem certeza que deseja excluir este veículo?')) {
            return;
        }

        try {
            const response = await fetch(`${this.baseURL}/vehicles/${vehicleId}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                this.showSuccess('Veículo excluído com sucesso!');
                this.loadVehicles();
                this.loadStatistics();
            } else {
                this.showError(result.message);
            }
        } catch (error) {
            console.error('Erro ao excluir veículo:', error);
            this.showError('Erro ao excluir veículo');
        }
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type) {
        // Remover notificação anterior se existir
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: bold;
            z-index: 1001;
            animation: slideIn 0.3s ease;
            background: ${type === 'success' ? '#4caf50' : '#f44336'};
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Adicionar estilos de animação para as notificações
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
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Inicializar a aplicação quando a página carregar
const vehicleManager = new VehicleManager();