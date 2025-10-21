import express from 'express';
import vehicleRoutes from './routes/vehicleRoutes.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware para parsing JSON
app.use(express.json());

// Middleware para servir arquivos estáticos
app.use(express.static('public'));

// Middleware de logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Rota principal
app.get('/', (req, res) => {
    res.json({
        message: 'Sistema de Gerenciamento de Veículos',
        version: '1.0.0',
        endpoints: {
            vehicles: '/api/vehicles',
            statistics: '/api/vehicles/statistics',
            documentation: '/docs'
        }
    });
});

// Rotas da API
app.use('/api', vehicleRoutes);

// Rota para documentação
app.get('/docs', (req, res) => {
    res.json({
        title: 'API de Gerenciamento de Veículos',
        description: 'Sistema para gerenciar veículos e verificar sua regularidade',
        endpoints: [
            {
                method: 'GET',
                path: '/api/vehicles',
                description: 'Listar todos os veículos',
                query_params: {
                    status: 'Filtrar por status (REGULAR/IRREGULAR)',
                    proprietario: 'Filtrar por nome do proprietário'
                }
            },
            {
                method: 'GET',
                path: '/api/vehicles/:id',
                description: 'Obter veículo por ID'
            },
            {
                method: 'POST',
                path: '/api/vehicles',
                description: 'Criar novo veículo',
                body: {
                    marca: 'string (obrigatório)',
                    modelo: 'string (obrigatório)',
                    ano: 'number (obrigatório)',
                    placa: 'string (obrigatório)',
                    cor: 'string (opcional)',
                    proprietario: 'string (obrigatório)'
                }
            },
            {
                method: 'PUT',
                path: '/api/vehicles/:id/documents',
                description: 'Atualizar documentos do veículo',
                body: {
                    licenciamento: 'boolean',
                    seguro: 'boolean',
                    ipva: 'boolean'
                }
            },
            {
                method: 'POST',
                path: '/api/vehicles/:id/fines',
                description: 'Adicionar multa ao veículo',
                body: {
                    descricao: 'string (obrigatório)',
                    valor: 'number (obrigatório)',
                    data: 'string (opcional - formato YYYY-MM-DD)'
                }
            },
            {
                method: 'DELETE',
                path: '/api/vehicles/:id/fines/:multaId',
                description: 'Quitar multa'
            },
            {
                method: 'GET',
                path: '/api/vehicles/statistics',
                description: 'Obter estatísticas dos veículos'
            },
            {
                method: 'DELETE',
                path: '/api/vehicles/:id',
                description: 'Deletar veículo'
            }
        ],
        status_types: {
            REGULAR: 'Veículo com todos os documentos em dia e sem multas',
            IRREGULAR: 'Veículo com documentos pendentes ou multas não pagas'
        },
        examples: {
            create_vehicle: {
                marca: 'Toyota',
                modelo: 'Corolla',
                ano: 2020,
                placa: 'ABC-1234',
                cor: 'Prata',
                proprietario: 'João Silva'
            },
            update_documents: {
                licenciamento: true,
                seguro: true,
                ipva: false
            },
            add_fine: {
                descricao: 'Excesso de velocidade',
                valor: 195.23,
                data: '2024-10-15'
            }
        }
    });
});

// Middleware de tratamento de erros
app.use((err, req, res, next) => {
    console.error('Erro:', err);
    res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
    });
});

// Middleware para rotas não encontradas
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Rota não encontrada'
    });
});

app.listen(PORT, () => {
    console.log(`🚗 Sistema de Gerenciamento de Veículos rodando na porta ${PORT}`);
    console.log(`📚 Documentação disponível em: http://localhost:${PORT}/docs`);
    console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
});