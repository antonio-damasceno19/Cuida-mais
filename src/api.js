const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

const endpoints = {
  networks: import.meta.env.VITE_SUPPORT_ENDPOINT || "/support-networks",
  reports: import.meta.env.VITE_REPORTS_ENDPOINT || "/reports",
};

function ensureUrl(path) {
  if (!API_URL) {
    throw new Error(
      "Configure VITE_API_URL no arquivo .env e reinicie o servidor.",
    );
  }
  return `${API_URL}${path}`;
}

async function request(path, options = {}) {
  const response = await fetch(ensureUrl(path), {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      `Erro ${response.status}: não foi possível concluir a operação.`;
    throw new Error(message);
  }

  return data;
}

function unwrapCollection(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

export const api = {
  async listNetworks() {
    const data = await request(endpoints.networks);
    return unwrapCollection(data);
  },
  createNetwork(payload) {
    return request(endpoints.networks, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  updateNetwork(id, payload) {
    return request(`${endpoints.networks}/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
  deleteNetwork(id) {
    return request(`${endpoints.networks}/${id}`, { method: "DELETE" });
  },
  createReport(payload) {
    return request(endpoints.reports, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
