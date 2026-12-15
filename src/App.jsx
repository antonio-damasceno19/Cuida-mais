import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  HeartHandshake,
  HeartPulse,
  MapPin,
  Menu,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { api } from "./api";

const categories = ["Todas", "Saúde", "Jurídico", "Violência", "Capacitação"];

function Header({ onReport }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="header">
      <a className="brand" href="#inicio" aria-label="Cuidar+ início">
        <span className="brand-mark"><HeartPulse size={22} /></span>
        <span>Cuidar<span className="brand-plus">+</span></span>
      </a>
      <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Abrir menu">
        {open ? <X /> : <Menu />}
      </button>
      <nav className={open ? "nav nav-open" : "nav"}>
        <a href="#inicio" onClick={() => setOpen(false)}>Início</a>
        <a href="#rede" onClick={() => setOpen(false)}>Rede de apoio</a>
        <a href="#sobre" onClick={() => setOpen(false)}>Sobre</a>
        <button className="button button-danger nav-report" onClick={onReport}>
          <AlertTriangle size={17} /> Preciso de ajuda
        </button>
      </nav>
    </header>
  );
}

function Hero({ onExplore, onReport }) {
  return (
    <section className="hero" id="inicio">
      <div className="hero-copy">
        <span className="eyebrow"><ShieldCheck size={16} /> Informação segura e acolhedora</span>
        <h1>Você não precisa enfrentar tudo <em>sozinha.</em></h1>
        <p>
          Encontre profissionais, serviços e redes de apoio preparados para ouvir,
          orientar e acolher mulheres em situação de vulnerabilidade.
        </p>
        <div className="hero-actions">
          <button className="button button-primary" onClick={onExplore}>
            Encontrar ajuda <ArrowRight size={18} />
          </button>
          <button className="button button-secondary" onClick={onReport}>
            Fazer uma denúncia
          </button>
        </div>
        <div className="safety-note">
          <ShieldCheck size={17} />
          <span>Sua busca é privada. Em perigo imediato, ligue <strong>190</strong>.</span>
        </div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="art-circle">
          <HeartHandshake size={92} strokeWidth={1.2} />
        </div>
        <div className="art-card art-card-top">
          <span className="art-icon"><Phone size={17} /></span>
          <span><small>Central de ajuda</small><strong>Disque 180</strong></span>
        </div>
        <div className="art-card art-card-bottom">
          <span className="art-icon"><Building2 size={17} /></span>
          <span><small>Rede próxima</small><strong>Pronta para acolher</strong></span>
        </div>
      </div>
    </section>
  );
}

function Notice() {
  return (
    <aside className="notice" id="sobre">
      <div className="notice-icon"><HeartHandshake /></div>
      <div>
        <strong>Você merece respeito e segurança.</strong>
        <p>A violência pode assumir muitas formas. Apoio profissional é um direito.</p>
      </div>
      <a href="#rede">Conheça os serviços <ArrowRight size={16} /></a>
    </aside>
  );
}

function NetworkModal({ network, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: network?.name || "",
    category: network?.category || "Saúde",
    address: network?.address || "",
    phone: network?.phone || "",
    description: network?.description || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await (network
        ? api.updateNetwork(network.id, form)
        : api.createNetwork(form));
      onSaved(network ? "Serviço atualizado com sucesso." : "Serviço cadastrado com sucesso.");
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="modal-kicker">Rede de apoio</span>
            <h2>{network ? "Editar serviço" : "Cadastrar serviço"}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Fechar"><X /></button>
        </div>
        <form className="form" onSubmit={submit}>
          {error && <div className="form-error">{error}</div>}
          <label>Nome do serviço<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Categoria<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Endereço ou região<input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
          <label>Telefone ou canal de atendimento<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label>Descrição curta<textarea required rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <button className="button button-primary" disabled={saving}>{saving ? "Salvando..." : "Salvar serviço"}</button>
        </form>
      </div>
    </div>
  );
}

function ReportModal({ onClose, onSent }) {
  const [form, setForm] = useState({ type: "Violência física", description: "", contact: "" });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      await api.createReport(form);
      onSent("Sua solicitação foi enviada. A equipe responsável entrará em contato quando houver retorno.");
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div><span className="modal-kicker">Ambiente seguro</span><h2>Solicitar ajuda</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Fechar"><X /></button>
        </div>
        <form className="form" onSubmit={submit}>
          {error && <div className="form-error">{error}</div>}
          <label>Tipo de situação<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option>Violência física</option><option>Violência psicológica</option><option>Violência sexual</option><option>Assédio</option><option>Outra situação</option></select></label>
          <label>Conte-nos o que aconteceu<textarea required rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <label>Contato opcional<input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="Telefone ou e-mail" /></label>
          <p className="privacy-text"><ShieldCheck size={16} /> Não compartilhe uma senha ou localização em tempo real.</p>
          <button className="button button-danger" disabled={sending}>{sending ? "Enviando..." : "Enviar solicitação"}</button>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const [networks, setNetworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [networkModal, setNetworkModal] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [toast, setToast] = useState("");

  async function loadNetworks() {
    setLoading(true);
    setError("");
    try {
      setNetworks(await api.listNetworks());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNetworks();
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return networks.filter((item) => {
      const matchesCategory = category === "Todas" || item.category === category;
      const haystack = `${item.name || ""} ${item.address || ""} ${item.description || ""}`.toLowerCase();
      return matchesCategory && (!term || haystack.includes(term));
    });
  }, [networks, query, category]);

  function scrollToNetworks() {
    document.getElementById("rede")?.scrollIntoView({ behavior: "smooth" });
  }

  async function removeNetwork(item) {
    if (!window.confirm(`Remover "${item.name}" da rede de apoio?`)) return;
    try {
      await api.deleteNetwork(item.id);
      setToast("Serviço removido com sucesso.");
      loadNetworks();
    } catch (err) {
      setToast(err.message);
    }
  }

  return (
    <>
      <Header onReport={() => setReportOpen(true)} />
      <main>
        <Hero onExplore={scrollToNetworks} onReport={() => setReportOpen(true)} />
        <Notice />
        <section className="network-section" id="rede">
          <div className="section-head">
            <div>
              <span className="section-kicker">Rede de apoio</span>
              <h2>Encontre suporte perto de você</h2>
            </div>
            <button className="button button-outline" onClick={() => setNetworkModal({})}>
              <Plus size={18} /> Cadastrar serviço
            </button>
          </div>
          <div className="filters">
            <label className="search-box">
              <Search size={18} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome ou região" />
            </label>
            <div className="category-list">
              {categories.map((item) => (
                <button key={item} className={category === item ? "category active" : "category"} onClick={() => setCategory(item)}>{item}</button>
              ))}
            </div>
          </div>
          {loading && <div className="state-card">Carregando serviços...</div>}
          {!loading && error && (
            <div className="state-card state-error">
              <AlertTriangle />
              <div><strong>Não foi possível carregar a rede.</strong><p>{error}</p></div>
              <button className="button button-secondary" onClick={loadNetworks}>Tentar novamente</button>
            </div>
          )}
          {!loading && !error && filtered.length === 0 && (
            <div className="state-card">
              <Search />
              <div><strong>Nenhum serviço encontrado.</strong><p>Ajuste os filtros ou cadastre uma nova opção.</p></div>
            </div>
          )}
          {!loading && !error && filtered.length > 0 && (
            <div className="network-grid">
              {filtered.map((item) => (
                <article className="network-card" key={item.id}>
                  <div className="card-top">
                    <span className="category-pill">{item.category || "Apoio"}</span>
                    <div className="card-actions">
                      <button onClick={() => setNetworkModal(item)} aria-label={`Editar ${item.name}`}>Editar</button>
                      <button className="delete-button" onClick={() => removeNetwork(item)} aria-label={`Excluir ${item.name}`}><Trash2 size={15} /></button>
                    </div>
                  </div>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <div className="card-meta">
                    {item.address && <span><MapPin size={16} /> {item.address}</span>}
                    {item.phone && <span><Phone size={16} /> {item.phone}</span>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      {networkModal && (
        <NetworkModal
          network={networkModal.id ? networkModal : null}
          onClose={() => setNetworkModal(null)}
          onSaved={(message) => { setToast(message); loadNetworks(); }}
        />
      )}
      {reportOpen && <ReportModal onClose={() => setReportOpen(false)} onSent={setToast} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
