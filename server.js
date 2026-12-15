import cors from "cors";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import swaggerUi from "swagger-ui-express";

const app = express();
const port = Number(process.env.PORT || 8080);
const dataFile = path.resolve("data/support-networks.json");

app.use(cors());
app.use(express.json());
app.use(express.static("dist"));

function readNetworks() {
  try {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
  } catch {
    return [];
  }
}

function writeNetworks(networks) {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(networks, null, 2));
}

function nextId(networks) {
  const highest = networks.reduce(
    (maximum, network) => Math.max(maximum, Number(network.id) || 0),
    0,
  );
  return highest + 1;
}

const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "Cuidar+ API",
    version: "1.0.0",
    description: "API da rede de apoio e inclusão de mulheres.",
  },
  servers: [{ url: "/api" }],
  paths: {
    "/support-networks": {
      get: {
        summary: "Listar serviços",
        responses: { 200: { description: "Lista de serviços" } },
      },
      post: {
        summary: "Cadastrar serviço",
        requestBody: { required: true },
        responses: { 201: { description: "Serviço criado" } },
      },
    },
    "/support-networks/{id}": {
      put: {
        summary: "Atualizar serviço",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: { required: true },
        responses: { 200: { description: "Serviço atualizado" } },
      },
      delete: {
        summary: "Excluir serviço",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 204: { description: "Serviço excluído" } },
      },
    },
    "/reports": {
      post: {
        summary: "Enviar solicitação de ajuda",
        requestBody: { required: true },
        responses: { 201: { description: "Solicitação registrada" } },
      },
    },
  },
};

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get("/api/docs.json", (_request, response) => response.json(swaggerDocument));

app.get("/api/support-networks", (_request, response) => {
  response.json(readNetworks());
});

app.post("/api/support-networks", (request, response) => {
  const { name, category, address, phone, description } = request.body;
  if (!name || !category || !address || !description) {
    return response.status(400).json({ message: "Informe nome, categoria, endereço e descrição." });
  }

  const networks = readNetworks();
  const network = {
    id: nextId(networks),
    name,
    category,
    address,
    phone: phone || "",
    description,
  };
  networks.push(network);
  writeNetworks(networks);
  return response.status(201).json(network);
});

app.put("/api/support-networks/:id", (request, response) => {
  const networks = readNetworks();
  const id = Number(request.params.id);
  const index = networks.findIndex((network) => Number(network.id) === id);

  if (index === -1) {
    return response.status(404).json({ message: "Serviço não encontrado." });
  }

  networks[index] = { ...networks[index], ...request.body, id };
  writeNetworks(networks);
  return response.json(networks[index]);
});

app.delete("/api/support-networks/:id", (request, response) => {
  const networks = readNetworks();
  const id = Number(request.params.id);
  const remaining = networks.filter((network) => Number(network.id) !== id);

  if (remaining.length === networks.length) {
    return response.status(404).json({ message: "Serviço não encontrado." });
  }

  writeNetworks(remaining);
  return response.status(204).send();
});

app.post("/api/reports", (request, response) => {
  const { type, description, contact } = request.body;
  if (!type || !description) {
    return response.status(400).json({ message: "Informe o tipo e descreva a situação." });
  }

  response.status(201).json({
    id: Date.now(),
    type,
    description,
    contact: contact || null,
  });
});

app.use((request, response, next) => {
  if (request.path.startsWith("/api/")) return next();
  if (!fs.existsSync(path.resolve("dist/index.html"))) {
    return response.status(404).send("Front-end não compilado. Execute npm run build.");
  }
  return response.sendFile(path.resolve("dist/index.html"));
});

app.listen(port, () => {
  console.log(`Cuidar+ API disponível em http://localhost:${port}`);
  console.log(`Swagger disponível em http://localhost:${port}/api/docs`);
});
