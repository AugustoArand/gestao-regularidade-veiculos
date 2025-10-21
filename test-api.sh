#!/bin/bash

# Script de teste para o Sistema de Gerenciamento de Veículos
# Este script demonstra as principais funcionalidades da API

echo "🚗 Sistema de Gerenciamento de Veículos - Teste da API"
echo "======================================================"

BASE_URL="http://localhost:3001/api"

echo -e "\n1. Listando todos os veículos:"
curl -s -X GET $BASE_URL/vehicles | jq '.'

echo -e "\n2. Obtendo estatísticas:"
curl -s -X GET $BASE_URL/vehicles/statistics | jq '.'

echo -e "\n3. Criando um novo veículo:"
NEW_VEHICLE='{"marca":"Chevrolet","modelo":"Onix","ano":2022,"placa":"ABC-5678","cor":"Branco","proprietario":"Carlos Silva"}'
curl -s -X POST $BASE_URL/vehicles -H "Content-Type: application/json" -d "$NEW_VEHICLE" | jq '.'

echo -e "\n4. Obtendo veículo por ID (ID: 1):"
curl -s -X GET $BASE_URL/vehicles/1 | jq '.'

echo -e "\n5. Atualizando documentos do veículo (ID: 1):"
UPDATE_DOCS='{"licenciamento":true,"seguro":true,"ipva":true}'
curl -s -X PUT $BASE_URL/vehicles/1/documents -H "Content-Type: application/json" -d "$UPDATE_DOCS" | jq '.'

echo -e "\n6. Adicionando multa ao veículo (ID: 2):"
NEW_FINE='{"descricao":"Estacionamento irregular","valor":80.00,"data":"2024-10-15"}'
curl -s -X POST $BASE_URL/vehicles/2/fines -H "Content-Type: application/json" -d "$NEW_FINE" | jq '.'

echo -e "\n7. Filtrando veículos regulares:"
curl -s -X GET "$BASE_URL/vehicles?status=REGULAR" | jq '.'

echo -e "\n8. Filtrando veículos irregulares:"
curl -s -X GET "$BASE_URL/vehicles?status=IRREGULAR" | jq '.'

echo -e "\n9. Estatísticas atualizadas:"
curl -s -X GET $BASE_URL/vehicles/statistics | jq '.'

echo -e "\n✅ Teste concluído! Verifique a interface web em:"
echo "   http://localhost:3000/html/index.html"
echo "📚 Documentação disponível em:"
echo "   http://localhost:3000/docs"