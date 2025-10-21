/**
 * Utilitários para validação de dados do sistema de veículos
 */

export class VehicleValidator {
    /**
     * Valida se uma placa está no formato brasileiro válido
     * @param {string} placa - Placa do veículo
     * @returns {boolean} - True se válida, false caso contrário
     */
    static validatePlaca(placa) {
        // Formato antigo: ABC-1234
        const formatoAntigo = /^[A-Z]{3}-\d{4}$/;
        // Formato Mercosul: ABC1D23
        const formatoMercosul = /^[A-Z]{3}\d[A-Z]\d{2}$/;
        
        if (!placa) return false;
        
        placa = placa.toUpperCase().replace(/\s/g, '');
        
        return formatoAntigo.test(placa) || formatoMercosul.test(placa);
    }

    /**
     * Valida se o ano do veículo é válido
     * @param {number} ano - Ano do veículo
     * @returns {boolean} - True se válido, false caso contrário
     */
    static validateAno(ano) {
        const anoAtual = new Date().getFullYear();
        return ano >= 1900 && ano <= anoAtual + 1;
    }

    /**
     * Valida dados completos de um veículo
     * @param {Object} vehicleData - Dados do veículo
     * @returns {Object} - Objeto com status de validação e erros
     */
    static validateVehicleData(vehicleData) {
        const errors = [];

        if (!vehicleData.marca || vehicleData.marca.trim().length < 2) {
            errors.push('Marca deve ter pelo menos 2 caracteres');
        }

        if (!vehicleData.modelo || vehicleData.modelo.trim().length < 2) {
            errors.push('Modelo deve ter pelo menos 2 caracteres');
        }

        if (!this.validateAno(vehicleData.ano)) {
            errors.push('Ano deve estar entre 1900 e o próximo ano');
        }

        if (!this.validatePlaca(vehicleData.placa)) {
            errors.push('Placa deve estar no formato ABC-1234 ou ABC1D23');
        }

        if (!vehicleData.proprietario || vehicleData.proprietario.trim().length < 2) {
            errors.push('Nome do proprietário deve ter pelo menos 2 caracteres');
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
}

/**
 * Utilitários para formatação de dados
 */
export class DataFormatter {
    /**
     * Formata uma placa para exibição
     * @param {string} placa - Placa do veículo
     * @returns {string} - Placa formatada
     */
    static formatPlaca(placa) {
        if (!placa) return '';
        
        placa = placa.toUpperCase().replace(/[^A-Z0-9]/g, '');
        
        // Se tem 7 caracteres, é formato antigo
        if (placa.length === 7) {
            return `${placa.slice(0, 3)}-${placa.slice(3)}`;
        }
        
        return placa;
    }

    /**
     * Formata valor monetário
     * @param {number} valor - Valor a ser formatado
     * @returns {string} - Valor formatado em reais
     */
    static formatCurrency(valor) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(valor);
    }

    /**
     * Formata data para exibição
     * @param {string} data - Data no formato ISO
     * @returns {string} - Data formatada
     */
    static formatDate(data) {
        return new Date(data).toLocaleDateString('pt-BR');
    }
}

/**
 * Utilitários para cálculos relacionados a veículos
 */
export class VehicleCalculator {
    /**
     * Calcula a idade do veículo
     * @param {number} ano - Ano do veículo
     * @returns {number} - Idade em anos
     */
    static calculateAge(ano) {
        return new Date().getFullYear() - ano;
    }

    /**
     * Calcula o valor total de multas
     * @param {Array} multas - Array de multas
     * @returns {number} - Valor total
     */
    static calculateTotalFines(multas) {
        return multas.reduce((total, multa) => total + multa.valor, 0);
    }

    /**
     * Verifica se o veículo precisa de inspeção veicular
     * @param {number} ano - Ano do veículo
     * @param {string} estado - Estado do veículo (opcional)
     * @returns {boolean} - True se precisa de inspeção
     */
    static needsInspection(ano, estado = 'SP') {
        const idade = this.calculateAge(ano);
        
        // Regras gerais (podem variar por estado)
        if (estado === 'SP') {
            return idade >= 3; // Em SP, carros com 3+ anos precisam de inspeção
        }
        
        return idade >= 5; // Regra geral para outros estados
    }
}

/**
 * Utilitários para relatórios
 */
export class ReportGenerator {
    /**
     * Gera relatório de irregularidades
     * @param {Array} vehicles - Lista de veículos
     * @returns {Object} - Relatório de irregularidades
     */
    static generateIrregularityReport(vehicles) {
        const irregular = vehicles.filter(v => v.status === 'IRREGULAR');
        const problemsCount = {};
        
        irregular.forEach(vehicle => {
            if (vehicle.problemas) {
                vehicle.problemas.forEach(problema => {
                    problemsCount[problema] = (problemsCount[problema] || 0) + 1;
                });
            }
        });
        
        return {
            totalIrregular: irregular.length,
            problemsBreakdown: problemsCount,
            mostCommonProblem: Object.keys(problemsCount).reduce((a, b) => 
                problemsCount[a] > problemsCount[b] ? a : b, null
            )
        };
    }

    /**
     * Gera relatório financeiro de multas
     * @param {Array} vehicles - Lista de veículos
     * @returns {Object} - Relatório financeiro
     */
    static generateFinancialReport(vehicles) {
        let totalFines = 0;
        let fineCount = 0;
        const finesByType = {};
        
        vehicles.forEach(vehicle => {
            vehicle.documentos.multas.forEach(multa => {
                totalFines += multa.valor;
                fineCount++;
                
                const tipo = multa.descricao.split(' ')[0]; // Primeira palavra como tipo
                finesByType[tipo] = (finesByType[tipo] || 0) + multa.valor;
            });
        });
        
        return {
            totalAmount: totalFines,
            fineCount: fineCount,
            averageFineValue: fineCount > 0 ? totalFines / fineCount : 0,
            finesByType: finesByType
        };
    }
}

/**
 * Utilitários para log e auditoria
 */
export class AuditLogger {
    /**
     * Log de ações do sistema
     * @param {string} action - Ação realizada
     * @param {Object} data - Dados relacionados à ação
     * @param {string} user - Usuário que realizou a ação
     */
    static log(action, data, user = 'system') {
        const logEntry = {
            timestamp: new Date().toISOString(),
            action: action,
            user: user,
            data: data
        };
        
        // Em um sistema real, isso seria enviado para um servidor de logs
        console.log('AUDIT LOG:', logEntry);
        
        // Salvar no localStorage para demonstração
        const logs = JSON.parse(localStorage.getItem('vehicleAuditLogs') || '[]');
        logs.push(logEntry);
        
        // Manter apenas os últimos 100 logs
        if (logs.length > 100) {
            logs.splice(0, logs.length - 100);
        }
        
        localStorage.setItem('vehicleAuditLogs', JSON.stringify(logs));
    }

    /**
     * Recupera logs de auditoria
     * @param {number} limit - Limite de logs a retornar
     * @returns {Array} - Array de logs
     */
    static getLogs(limit = 50) {
        const logs = JSON.parse(localStorage.getItem('vehicleAuditLogs') || '[]');
        return logs.slice(-limit).reverse(); // Últimos logs primeiro
    }
}

export default {
    VehicleValidator,
    DataFormatter,
    VehicleCalculator,
    ReportGenerator,
    AuditLogger
};