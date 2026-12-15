# Cuidar+

Front-end React/Vite para uma rede de apoio e inclusão de mulheres.

## Executar

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run server
```

O comando `npm.cmd run build` gera a pasta `dist` antes de iniciar o servidor. As dependências são restauradas pelo `package-lock.json`; não é necessário versionar `node_modules`.

Para desenvolvimento com atualização automática:

```powershell
npm.cmd run dev
npm.cmd run server
```

Edite o `.env` com a URL da API da Sprint 1, se necessário. Não publique o `.env` caso contenha credenciais ou dados privados; use `.env.example` como modelo.

## Integração

O arquivo `src/api.js` centraliza todas as chamadas HTTP:

- `GET <SUPPORT_ENDPOINT>`: lista os serviços;
- `POST <SUPPORT_ENDPOINT>`: cadastra um serviço;
- `PUT <SUPPORT_ENDPOINT>/<id>`: atualiza um serviço;
- `DELETE <SUPPORT_ENDPOINT>/<id>`: remove um serviço;
- `POST <REPORTS_ENDPOINT>`: envia uma solicitação de ajuda.

A interface considera respostas como arrays ou respostas paginadas nos formatos `content`, `data` e `items`.
