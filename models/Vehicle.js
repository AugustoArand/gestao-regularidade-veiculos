class Vehicle {
    constructor(id, marca, modelo, ano, placa, cor, proprietario) {
        this.id = id;
        this.marca = marca;
        this.modelo = modelo;
        this.ano = ano;
        this.placa = placa;
        this.cor = cor;
        this.proprietario = proprietario;
        this.documentos = {
            licenciamento: false,
            seguro: false,
            ipva: false,
            multas: []
        };
        this.status = this.calcularStatus();
    }

    // Método para verificar se o veículo está regular
    calcularStatus() {
        const documentosOk = this.documentos.licenciamento && 
                           this.documentos.seguro && 
                           this.documentos.ipva;
        
        const semMulttasPendentes = this.documentos.multas.length === 0;
        
        if (documentosOk && semMulttasPendentes) {
            return 'REGULAR';
        } else {
            return 'IRREGULAR';
        }
    }

    // Método para atualizar documentos
    atualizarDocumentos(licenciamento, seguro, ipva) {
        this.documentos.licenciamento = licenciamento;
        this.documentos.seguro = seguro;
        this.documentos.ipva = ipva;
        this.status = this.calcularStatus();
    }

    // Método para adicionar multa
    adicionarMulta(descricao, valor, data) {
        this.documentos.multas.push({
            id: Date.now(),
            descricao,
            valor,
            data,
            paga: false
        });
        this.status = this.calcularStatus();
    }

    // Método para quitar multa
    quitarMulta(multaId) {
        const multaIndex = this.documentos.multas.findIndex(multa => multa.id === multaId);
        if (multaIndex !== -1) {
            this.documentos.multas.splice(multaIndex, 1);
            this.status = this.calcularStatus();
            return true;
        }
        return false;
    }

    // Método para obter detalhes da irregularidade
    obterDetalhesIrregularidade() {
        if (this.status === 'REGULAR') {
            return null;
        }

        const problemas = [];
        
        if (!this.documentos.licenciamento) {
            problemas.push('Licenciamento em atraso');
        }
        
        if (!this.documentos.seguro) {
            problemas.push('Seguro obrigatório em atraso');
        }
        
        if (!this.documentos.ipva) {
            problemas.push('IPVA em atraso');
        }
        
        if (this.documentos.multas.length > 0) {
            problemas.push(`${this.documentos.multas.length} multa(s) pendente(s)`);
        }

        return problemas;
    }

    // Método para serializar o objeto
    toJSON() {
        return {
            id: this.id,
            marca: this.marca,
            modelo: this.modelo,
            ano: this.ano,
            placa: this.placa,
            cor: this.cor,
            proprietario: this.proprietario,
            documentos: this.documentos,
            status: this.status,
            problemas: this.obterDetalhesIrregularidade()
        };
    }
}

export default Vehicle;