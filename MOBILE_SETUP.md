# Configuração para Mobile

## Problema de Network Error no Mobile

Quando você testa o app no dispositivo móvel e recebe "network error" no login, isso geralmente acontece porque o dispositivo móvel não consegue acessar `localhost`.

## Solução

### 1. Identifique seu IP local

Quando você executa `npx expo start`, o Expo mostra uma linha como:
```
› Metro waiting on exp://192.168.100.15:8082
```

O IP mostrado (`192.168.100.15` no exemplo) é o IP da sua máquina na rede local.

### 2. Configure o IP no arquivo de configuração

Edite o arquivo `config/api.js` e atualize o valor de `LOCAL_IP`:

```javascript
const API_CONFIG = {
  // Atualize este IP com o IP mostrado no Expo
  LOCAL_IP: '192.168.100.15', // ← Substitua pelo seu IP
  
  BACKEND_PORT: 8090,
  TIMEOUT: 10000
}
```

### 3. Certifique-se de que o backend está rodando

Verifique se o backend está rodando na porta 8090:
```bash
netstat -an | findstr :8090
```

### 4. Teste no dispositivo móvel

1. Escaneie o QR code com o Expo Go
2. Tente fazer login
3. Se ainda houver erro, verifique os logs no terminal do Expo

## Logs de Debug

O app agora inclui logs detalhados para ajudar no debug:
- `[HttpClient] Usando API Base URL: ...` - mostra qual URL está sendo usada
- `[HttpClient] Erro na requisição: ...` - mostra detalhes dos erros de rede

## Ambientes

- **Web**: Usa `http://localhost:8090/api`
- **Mobile**: Usa `http://[SEU_IP]:8090/api`

O app detecta automaticamente o ambiente e usa a URL correta.