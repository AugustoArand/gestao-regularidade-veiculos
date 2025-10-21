import Vehicle from '../models/Vehicle.js';

// Simulando um banco de dados em memória
let vehicles = [];
let nextId = 1;

// Dados de exemplo
vehicles.push(
    new Vehicle(nextId++, 'Toyota', 'Corolla', 2020, 'ABC-1234', 'Prata', 'João Silva'),
    new Vehicle(nextId++, 'Honda', 'Civic', 2019, 'DEF-5678', 'Preto', 'Maria Santos'),
    new Vehicle(nextId++, 'Volkswagen', 'Golf', 2021, 'GHI-9012', 'Branco', 'Pedro Costa')
);

// Configurando alguns veículos como exemplo
vehicles[0].atualizarDocumentos(true, true, true); // Regular
vehicles[1].atualizarDocumentos(true, false, true); // Irregular (sem seguro)
vehicles[1].adicionarMulta('Excesso de velocidade', 195.23, '2024-10-01');
vehicles[2].atualizarDocumentos(false, true, false); // Irregular (sem licenciamento e IPVA)

class VehicleController {
    // Listar todos os veículos
    static getAllVehicles(req, res) {
        try {
            const { status, proprietario } = req.query;
            
            let filteredVehicles = vehicles;
            
            // Filtrar por status se especificado
            if (status) {
                filteredVehicles = filteredVehicles.filter(vehicle => 
                    vehicle.status.toLowerCase() === status.toLowerCase()
                );
            }
            
            // Filtrar por proprietário se especificado
            if (proprietario) {
                filteredVehicles = filteredVehicles.filter(vehicle => 
                    vehicle.proprietario.toLowerCase().includes(proprietario.toLowerCase())
                );
            }
            
            res.json({
                success: true,
                total: filteredVehicles.length,
                data: filteredVehicles.map(vehicle => vehicle.toJSON())
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    // Obter veículo por ID
    static getVehicleById(req, res) {
        try {
            const { id } = req.params;
            const vehicle = vehicles.find(v => v.id === parseInt(id));
            
            if (!vehicle) {
                return res.status(404).json({
                    success: false,
                    message: 'Veículo não encontrado'
                });
            }
            
            res.json({
                success: true,
                data: vehicle.toJSON()
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    // Criar novo veículo
    static createVehicle(req, res) {
        try {
            const { marca, modelo, ano, placa, cor, proprietario } = req.body;
            
            // Validações básicas
            if (!marca || !modelo || !ano || !placa || !proprietario) {
                return res.status(400).json({
                    success: false,
                    message: 'Campos obrigatórios: marca, modelo, ano, placa, proprietario'
                });
            }
            
            // Verificar se a placa já existe
            const existingVehicle = vehicles.find(v => v.placa === placa);
            if (existingVehicle) {
                return res.status(400).json({
                    success: false,
                    message: 'Já existe um veículo cadastrado com esta placa'
                });
            }
            
            const newVehicle = new Vehicle(nextId++, marca, modelo, ano, placa, cor, proprietario);
            vehicles.push(newVehicle);
            
            res.status(201).json({
                success: true,
                message: 'Veículo criado com sucesso',
                data: newVehicle.toJSON()
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    // Atualizar documentos do veículo
    static updateVehicleDocuments(req, res) {
        try {
            const { id } = req.params;
            const { licenciamento, seguro, ipva } = req.body;
            
            const vehicle = vehicles.find(v => v.id === parseInt(id));
            
            if (!vehicle) {
                return res.status(404).json({
                    success: false,
                    message: 'Veículo não encontrado'
                });
            }
            
            vehicle.atualizarDocumentos(licenciamento, seguro, ipva);
            
            res.json({
                success: true,
                message: 'Documentos atualizados com sucesso',
                data: vehicle.toJSON()
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    // Adicionar multa ao veículo
    static addFine(req, res) {
        try {
            const { id } = req.params;
            const { descricao, valor, data } = req.body;
            
            if (!descricao || !valor) {
                return res.status(400).json({
                    success: false,
                    message: 'Campos obrigatórios: descricao, valor'
                });
            }
            
            const vehicle = vehicles.find(v => v.id === parseInt(id));
            
            if (!vehicle) {
                return res.status(404).json({
                    success: false,
                    message: 'Veículo não encontrado'
                });
            }
            
            vehicle.adicionarMulta(descricao, valor, data || new Date().toISOString().split('T')[0]);
            
            res.json({
                success: true,
                message: 'Multa adicionada com sucesso',
                data: vehicle.toJSON()
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    // Quitar multa
    static payFine(req, res) {
        try {
            const { id, multaId } = req.params;
            
            const vehicle = vehicles.find(v => v.id === parseInt(id));
            
            if (!vehicle) {
                return res.status(404).json({
                    success: false,
                    message: 'Veículo não encontrado'
                });
            }
            
            const success = vehicle.quitarMulta(parseInt(multaId));
            
            if (!success) {
                return res.status(404).json({
                    success: false,
                    message: 'Multa não encontrada'
                });
            }
            
            res.json({
                success: true,
                message: 'Multa quitada com sucesso',
                data: vehicle.toJSON()
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    // Obter estatísticas
    static getStatistics(req, res) {
        try {
            const totalVehicles = vehicles.length;
            const regularVehicles = vehicles.filter(v => v.status === 'REGULAR').length;
            const irregularVehicles = vehicles.filter(v => v.status === 'IRREGULAR').length;
            const totalFines = vehicles.reduce((total, v) => total + v.documentos.multas.length, 0);
            
            res.json({
                success: true,
                data: {
                    totalVeiculos: totalVehicles,
                    veiculosRegulares: regularVehicles,
                    veiculosIrregulares: irregularVehicles,
                    percentualRegularidade: totalVehicles > 0 ? ((regularVehicles / totalVehicles) * 100).toFixed(2) : 0,
                    totalMultas: totalFines
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }

    // Deletar veículo
    static deleteVehicle(req, res) {
        try {
            const { id } = req.params;
            const vehicleIndex = vehicles.findIndex(v => v.id === parseInt(id));
            
            if (vehicleIndex === -1) {
                return res.status(404).json({
                    success: false,
                    message: 'Veículo não encontrado'
                });
            }
            
            vehicles.splice(vehicleIndex, 1);
            
            res.json({
                success: true,
                message: 'Veículo deletado com sucesso'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error.message
            });
        }
    }
}

export default VehicleController;