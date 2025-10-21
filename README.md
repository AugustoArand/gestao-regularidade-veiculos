# Sistema de Gerenciamento de Veículos

Um sistema completo para gerenciamento de veículos com verificação de regularidade, desenvolvido com Node.js, Express e arquitetura MVC.

## 🚗 Funcionalidades

### Principais Recursos
- **Cadastro de Veículos**: Registre veículos com informações completas
- **Verificação de Regularidade**: Sistema automático que avalia se o veículo está regular ou irregular
- **Gerenciamento de Documentos**: Controle de licenciamento, seguro obrigatório e IPVA
- **Sistema de Multas**: Adicione e quite multas dos veículos
- **Relatórios e Estatísticas**: Visualize dados consolidados do sistema
- **Interface Web Responsiva**: Interface moderna e intuitiva

### Critérios de Regularidade
Um veículo é considerado **REGULAR** quando:
- ✅ Licenciamento em dia
- ✅ Seguro obrigatório em dia  
- ✅ IPVA em dia
- ✅ Sem multas pendentes

Caso contrário, é classificado como **IRREGULAR**.

## 🛠️ Tecnologias Utilizadas

- **Backend**: Node.js + Express.js
- **Arquitetura**: MVC (Model-View-Controller)
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Dados**: Armazenamento em memória (simulando banco de dados)

## 📁 Estrutura do Projeto

```
projeto-api-node-mvc/
├── controllers/
│   └── VehicleController.js     # Controlador dos veículos
├── models/
│   └── Vehicle.js               # Modelo de dados do veículo
├── routes/
│   └── vehicleRoutes.js         # Rotas da API
├── utils/
│   └── vehicleUtils.js          # Utilitários e validações
├── public/
│   ├── css/
│   │   └── style.css            # Estilos da interface
│   ├── js/
│   │   └── app.js               # JavaScript do frontend
│   └── html/
│       └── index.html           # Interface principal
├── views/                       # Views (caso necessário)
├── package.json                 # Dependências do projeto
└── index.js                     # Arquivo principal do servidor
```

## 🚀 Como Executar

### Pré-requisitos
- Node.js (versão 14 ou superior)
- NPM

### Instalação e Execução

1. **Clone o repositório** (se aplicável):
   ```bash
   git clone <url-do-repositorio>
   cd projeto-api-node-mvc
   ```

2. **Instale as dependências**:
   ```bash
   npm install
   ```

3. **Execute o servidor**:
   ```bash
   npm start
   # ou
   npm run dev
   ```

4. **Acesse a aplicação**:
- Aplicação principal: http://localhost:3001/
- API de veículos: http://localhost:3001/api/vehicles
- Documentação: http://localhost:3001/docs
- Estatísticas: http://localhost:3001/api/vehicles/statistics
- Interface Web: http://localhost:3001/html/index.html

## 📊 API Endpoints

### Veículos
- `GET /api/vehicles` - Listar todos os veículos
- `GET /api/vehicles/:id` - Obter veículo por ID
- `POST /api/vehicles` - Criar novo veículo
- `PUT /api/vehicles/:id/documents` - Atualizar documentos
- `POST /api/vehicles/:id/fines` - Adicionar multa
- `DELETE /api/vehicles/:id/fines/:multaId` - Quitar multa
- `DELETE /api/vehicles/:id` - Deletar veículo

### Estatísticas
- `GET /api/vehicles/statistics` - Obter estatísticas gerais

### Documentação
- `GET /docs` - Documentação completa da API

## 💡 Exemplos de Uso

### Criar um Veículo
```json
POST /api/vehicles
{
  "marca": "Toyota",
  "modelo": "Corolla",
  "ano": 2020,
  "placa": "ABC-1234",
  "cor": "Prata",
  "proprietario": "João Silva"
}
```

### Atualizar Documentos
```json
PUT /api/vehicles/1/documents
{
  "licenciamento": true,
  "seguro": true,
  "ipva": false
}
```

### Adicionar Multa
```json
POST /api/vehicles/1/fines
{
  "descricao": "Excesso de velocidade",
  "valor": 195.23,
  "data": "2024-10-15"
}
```

## 🎨 Interface Web

A interface web oferece:
- **Dashboard com Estatísticas**: Visão geral dos veículos
- **Formulário de Cadastro**: Adicione novos veículos facilmente
- **Lista de Veículos**: Visualize todos os veículos com status
- **Filtros**: Filtre por status ou proprietário
- **Modais Interativos**: Gerencie documentos e multas
- **Design Responsivo**: Funciona em desktop e mobile

## 🔧 Funcionalidades Avançadas

### Validações
- Validação de placa (formato brasileiro antigo e Mercosul)
- Validação de ano do veículo
- Validação de campos obrigatórios

### Utilitários
- Formatação de dados (placa, moeda, data)
- Cálculos relacionados a veículos
- Geração de relatórios
- Sistema de auditoria

### Sistema de Notificações
- Notificações de sucesso e erro
- Feedback visual para todas as ações

## 📈 Dados de Exemplo

O sistema vem com dados pré-carregados para demonstração:
- 3 veículos de exemplo
- Diferentes status de regularidade
- Multas e documentos variados

## 🔮 Possíveis Melhorias

- Integração com banco de dados real
- Sistema de autenticação
- Relatórios em PDF
- Integração com APIs externas (DETRAN, SEFAZ)
- Notificações por email
- Cache de dados
- Testes automatizados

## 📝 Licença

Este projeto está sob a licença ISC.

## 👥 Contribuição

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues ou pull requests.

---

**Desenvolvido com ❤️ utilizando Node.js e Express**