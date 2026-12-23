const STORAGE_KEYS = {
  produtos: "catalogo_prata_produtos_v1",
  vendas: "catalogo_prata_vendas_v1"
};

const PRODUTOS_PADRAO = [
  { id: "PRD-012", nome: "Bracelete 3mm", categoria: "Braceletes", preco: 170.00, estoque: 2, imagem: "bracelete-3mm.jpg", obs: "" },
  { id: "PRD-013", nome: "Pulseira ribeira cristal", categoria: "Pulseiras", preco: 249.99, estoque: 1, imagem: "pulseira-ribeira-cristal.jpg", obs: "" },
  { id: "PRD-014", nome: "Pulseira ribeira preto", categoria: "Pulseiras", preco: 249.99, estoque: 1, imagem: "pulseira-ribeira-preto.jpg", obs: "" },
  { id: "PRD-015", nome: "Pulseira bismak", categoria: "Pulseiras", preco: 100.00, estoque: 1, imagem: "pulseira-bismak.jpg", obs: "" },
  { id: "PRD-016", nome: "Pulseira baby coração verde", categoria: "Pulseiras", preco: 110.00, estoque: 1, imagem: "pulseira-baby-coracao-verde.jpg", obs: "" },
  { id: "PRD-017", nome: "Pulseira pipoca", categoria: "Pulseiras", preco: 119.00, estoque: 1, imagem: "pulseira-pipoca.jpg", obs: "" },
  { id: "PRD-018", nome: "Pulseira baiano", categoria: "Pulseiras", preco: 95.00, estoque: 1, imagem: "pulseira-baiano.jpg", obs: "" },
  { id: "PRD-019", nome: "Pulseira masculina", categoria: "Pulseiras", preco: 209.00, estoque: 2, imagem: "pulseira-masculina.jpg", obs: "" },
  { id: "PRD-020", nome: "Pulseira masculina 3mm", categoria: "Pulseiras", preco: 250.00, estoque: 1, imagem: "pulseira-masculina-3mm.jpg", obs: "" },
  { id: "PRD-021", nome: "Pulseira 3 trevo", categoria: "Pulseiras", preco: 150.00, estoque: 1, imagem: "pulseira-3-trevo.jpg", obs: "" },
  { id: "PRD-022", nome: "Pulseira masculina 2mm grumet", categoria: "Pulseiras", preco: 190.00, estoque: 1, imagem: "pulseira-masculina-2mm-grumet.jpg", obs: "" },
  { id: "PRD-023", nome: "Pulseira 1 trevo", categoria: "Pulseiras", preco: 130.00, estoque: 1, imagem: "pulseira-1-trevo.jpg", obs: "" },
  { id: "PRD-024", nome: "Bracelete dois corações", categoria: "Braceletes", preco: 130.00, estoque: 1, imagem: "bracelete-dois-coracoes.jpg", obs: "" },
  { id: "PRD-025", nome: "Pulseira baby", categoria: "Pulseiras", preco: 80.00, estoque: 2, imagem: "pulseira-baby.jpg", obs: "" }
];

let produtos = carregarProdutos();
let vendas = carregarVendas();

const els = {
  statsGrid: document.getElementById("statsGrid"),
  catalogoGrid: document.getElementById("catalogoGrid"),
  vendasBody: document.getElementById("vendasBody"),
  vendasCount: document.getElementById("vendasCount"),
  buscaInput: document.getElementById("buscaInput"),
  categoriaSelect: document.getElementById("categoriaSelect"),
  estoqueSelect: document.getElementById("estoqueSelect"),
  modalProduto: document.getElementById("modalProduto"),
  modalVenda: document.getElementById("modalVenda"),
  formProduto: document.getElementById("formProduto"),
  formVenda: document.getElementById("formVenda")
};

function carregarProdutos() {
  const raw = localStorage.getItem(STORAGE_KEYS.produtos);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.produtos, JSON.stringify(PRODUTOS_PADRAO));
    return structuredClone(PRODUTOS_PADRAO);
  }
  return JSON.parse(raw);
}

function carregarVendas() {
  const raw = localStorage.getItem(STORAGE_KEYS.vendas);
  return raw ? JSON.parse(raw) : [];
}

function salvarTudo() {
  localStorage.setItem(STORAGE_KEYS.produtos, JSON.stringify(produtos));
  localStorage.setItem(STORAGE_KEYS.vendas, JSON.stringify(vendas));
}

function formatBRL(valor) {
  return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function proximoIdSugerido() {
  const nums = produtos
    .map(p => parseInt(String(p.id).replace(/\D/g, ""), 10))
    .filter(n => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `PRD-${String(next).padStart(3, "0")}`;
}

function renderStats() {
  const totalSkus = produtos.length;
  const totalUnidades = produtos.reduce((acc, p) => acc + Number(p.estoque || 0), 0);
  const valorEstoque = produtos.reduce((acc, p) => acc + Number(p.preco || 0) * Number(p.estoque || 0), 0);
  const receitaVendas = vendas.reduce((acc, v) => acc + Number(v.total || 0), 0);

  els.statsGrid.innerHTML = `
    <div class="stat-card"><div class="stat-label">Modelos (SKUs)</div><div class="stat-value">${totalSkus}</div></div>
    <div class="stat-card"><div class="stat-label">Unidades em Estoque</div><div class="stat-value">${totalUnidades}</div></div>
    <div class="stat-card"><div class="stat-label">Valor em Estoque</div><div class="stat-value">${formatBRL(valorEstoque)}</div></div>
    <div class="stat-card"><div class="stat-label">Total Vendido</div><div class="stat-value">${formatBRL(receitaVendas)}</div></div>
  `;
}

function badgeEstoque(qtd) {
  if (qtd <= 0) return `<span class="badge zero">Esgotado (0)</span>`;
  if (qtd === 1) return `<span class="badge warn">Estoque: 1 un.</span>`;
  return `<span class="badge ok">Estoque: ${qtd} un.</span>`;
}

function renderCatalogo() {
  const termo = els.buscaInput.value.trim().toLowerCase();
  const cat = els.categoriaSelect.value;
  const est = els.estoqueSelect.value;

  const filtrados = produtos.filter(p => {
    const matchTexto = !termo || p.id.toLowerCase().includes(termo) || p.nome.toLowerCase().includes(termo);
    const matchCat = !cat || p.categoria === cat;
    const qtd = Number(p.estoque || 0);
    const matchEst =
      !est ||
      (est === "disponivel" && qtd > 0) ||
      (est === "baixo" && qtd === 1) ||
      (est === "zerado" && qtd === 0);
    return matchTexto && matchCat && matchEst;
  });

  if (!filtrados.length) {
    els.catalogoGrid.innerHTML = `<p style="color:var(--muted)">Nenhum produto encontrado.</p>`;
    return;
  }

  els.catalogoGrid.innerHTML = filtrados.map(p => {
    const imgSrc = p.imagem ? `img/${p.imagem}` : "";
    return `
      <article class="card">
        <div class="card-img-wrap">
          ${imgSrc
            ? `<img src="${imgSrc}" alt="${p.nome}" onerror="this.outerHTML='<div class=\\'img-fallback\\'>Sem foto em img/${p.imagem}</div>'" />`
            : `<div class="img-fallback">Sem imagem</div>`
          }
        </div>
        <div class="card-body">
          <div class="card-top">
            <span>${p.id}</span>
            <span>${p.categoria}</span>
          </div>
          <h3 class="card-title">${p.nome}</h3>
          <div class="card-price">${formatBRL(p.preco)}</div>
          ${badgeEstoque(Number(p.estoque || 0))}
          ${p.obs ? `<small style="color:var(--muted)">${p.obs}</small>` : ""}
          <div class="card-actions">
            <button class="btn btn-primary" onclick="abrirVenda('${p.id}')" ${p.estoque <= 0 ? "disabled" : ""}>Vender</button>
            <button class="btn btn-secondary" onclick="abrirEdicao('${p.id}')">Editar</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function renderVendas() {
  els.vendasCount.textContent = vendas.length;
  if (!vendas.length) {
    els.vendasBody.innerHTML = `<tr><td colspan="7" style="color:var(--muted)">Nenhuma venda registrada ainda.</td></tr>`;
    return;
  }

  els.vendasBody.innerHTML = vendas.map(v => `
    <tr>
      <td>${new Date(v.data).toLocaleString("pt-BR")}</td>
      <td>${v.produtoId}</td>
      <td>${v.nome}</td>
      <td>${v.qtd}</td>
      <td>${formatBRL(v.precoUnitario)}</td>
      <td>${formatBRL(v.total)}</td>
      <td><button class="btn btn-danger-outline" onclick="estornarVenda('${v.id}')">Estornar</button></td>
    </tr>
  `).join("");
}

function abrirNovoProduto() {
  document.getElementById("modalProdutoTitulo").textContent = "Novo Produto";
  document.getElementById("prodEditId").value = "";
  document.getElementById("prodId").value = proximoIdSugerido();
  document.getElementById("prodNome").value = "";
  document.getElementById("prodCategoria").value = "Pulseiras";
  document.getElementById("prodPreco").value = "";
  document.getElementById("prodEstoque").value = "1";
  document.getElementById("prodImagem").value = "";
  document.getElementById("prodObs").value = "";
  els.modalProduto.showModal();
}

window.abrirEdicao = function (id) {
  const p = produtos.find(item => item.id === id);
  if (!p) return;
  document.getElementById("modalProdutoTitulo").textContent = `Editar ${p.id}`;
  document.getElementById("prodEditId").value = p.id;
  document.getElementById("prodId").value = p.id;
  document.getElementById("prodNome").value = p.nome;
  document.getElementById("prodCategoria").value = p.categoria;
  document.getElementById("prodPreco").value = p.preco;
  document.getElementById("prodEstoque").value = p.estoque;
  document.getElementById("prodImagem").value = p.imagem || "";
  document.getElementById("prodObs").value = p.obs || "";
  els.modalProduto.showModal();
};

window.abrirVenda = function (id) {
  const p = produtos.find(item => item.id === id);
  if (!p || p.estoque <= 0) return;
  document.getElementById("vendaProdId").value = p.id;
  document.getElementById("vendaResumo").textContent =
    `${p.id} — ${p.nome} (${formatBRL(p.preco)}) • Disponível: ${p.estoque} un.`;
  const inputQtd = document.getElementById("vendaQtd");
  inputQtd.max = p.estoque;
  inputQtd.value = 1;
  els.modalVenda.showModal();
};

window.estornarVenda = function (vendaId) {
  const idx = vendas.findIndex(v => v.id === vendaId);
  if (idx === -1) return;
  const venda = vendas[idx];
  const prod = produtos.find(p => p.id === venda.produtoId);
  if (prod) prod.estoque = Number(prod.estoque || 0) + Number(venda.qtd || 0);
  vendas.splice(idx, 1);
  salvarTudo();
  renderAll();
};

els.formProduto.addEventListener("submit", e => {
  e.preventDefault();
  const editId = document.getElementById("prodEditId").value;
  const novoItem = {
    id: document.getElementById("prodId").value.trim().toUpperCase(),
    nome: document.getElementById("prodNome").value.trim(),
    categoria: document.getElementById("prodCategoria").value,
    preco: parseFloat(document.getElementById("prodPreco").value),
    estoque: parseInt(document.getElementById("prodEstoque").value, 10) || 1,
    imagem: document.getElementById("prodImagem").value.trim(),
    obs: document.getElementById("prodObs").value.trim()
  };

  if (editId) {
    const idx = produtos.findIndex(p => p.id === editId);
    if (idx !== -1) produtos[idx] = novoItem;
  } else {
    if (produtos.some(p => p.id === novoItem.id)) {
      alert("Já existe um produto com esse ID.");
      return;
    }
    produtos.push(novoItem);
  }

  salvarTudo();
  els.modalProduto.close();
  renderAll();
});

els.formVenda.addEventListener("submit", e => {
  e.preventDefault();
  const id = document.getElementById("vendaProdId").value;
  const qtd = parseInt(document.getElementById("vendaQtd").value, 10);
  const p = produtos.find(item => item.id === id);
  if (!p || qtd <= 0 || qtd > p.estoque) return;

  p.estoque -= qtd;
  vendas.unshift({
    id: `VND-${Date.now()}`,
    data: new Date().toISOString(),
    produtoId: p.id,
    nome: p.nome,
    qtd,
    precoUnitario: p.preco,
    total: Number((p.preco * qtd).toFixed(2))
  });

  salvarTudo();
  els.modalVenda.close();
  renderAll();
});

document.getElementById("btnNovoProduto").addEventListener("click", abrirNovoProduto);

document.querySelectorAll("[data-close]").forEach(btn => {
  btn.addEventListener("click", () => document.getElementById(btn.dataset.close).close());
});

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`tab-${tab.dataset.tab}`).classList.add("active");
  });
});

[els.buscaInput, els.categoriaSelect, els.estoqueSelect].forEach(el => {
  el.addEventListener("input", renderCatalogo);
  el.addEventListener("change", renderCatalogo);
});

document.getElementById("btnExportar").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ produtos, vendas }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `catalogo-prata-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("inputImportar").addEventListener("change", async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  const data = JSON.parse(await file.text());
  if (Array.isArray(data.produtos)) produtos = data.produtos;
  if (Array.isArray(data.vendas)) vendas = data.vendas;
  salvarTudo();
  renderAll();
  e.target.value = "";
});

document.getElementById("btnResetCatalogo").addEventListener("click", () => {
  if (!confirm("Restaurar catálogo padrão (PRD-012 a PRD-025) e limpar histórico?")) return;
  produtos = structuredClone(PRODUTOS_PADRAO);
  vendas = [];
  salvarTudo();
  renderAll();
});

function renderAll() {
  renderStats();
  renderCatalogo();
  renderVendas();
}

renderAll();