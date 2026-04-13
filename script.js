let dados = JSON.parse(localStorage.getItem("caixa")) || [];
let grafico;

function salvar() {
  localStorage.setItem("caixa", JSON.stringify(dados));
}

function adicionar() {
  const usuario = document.getElementById("usuario").value;
  const descricao = document.getElementById("descricao").value;
  const valor = parseFloat(document.getElementById("valor").value);
  const tipo = document.getElementById("tipo").value;
  const data = document.getElementById("data").value;
  const file = document.getElementById("comprovante").files[0];

  if (!usuario || !descricao || !valor || !data) {
    alert("Preencha tudo");
    return;
  }

  if (file) {
    comprimirImagem(file, 300).then(img => {
      dados.push({ usuario, descricao, valor, tipo, data, comprovante: img });
      salvar();
      atualizarTela();
    });
  } else {
    dados.push({ usuario, descricao, valor, tipo, data, comprovante: null });
    salvar();
    atualizarTela();
  }
}

function comprimirImagem(file, max) {
  return new Promise(resolve => {
    const reader = new FileReader();

    reader.onload = e => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width;
        let h = img.height;

        if (w > max) {
          h *= max / w;
          w = max;
        }

        canvas.width = w;
        canvas.height = h;

        canvas.getContext("2d").drawImage(img, 0, 0, w, h);

        resolve(canvas.toDataURL("image/jpeg", 0.5));
      };

      img.src = e.target.result;
    };

    reader.readAsDataURL(file);
  });
}

function atualizarTela() {
  const lista = document.getElementById("lista");
  const galeria = document.getElementById("galeria");
  const total = document.getElementById("totalDia");

  lista.innerHTML = "";
  galeria.innerHTML = "";

  let entradas = 0;
  let saidas = 0;

  dados.forEach((d, i) => {
    const li = document.createElement("li");

    li.innerHTML = `
      ${d.usuario} - ${d.descricao} - R$ ${d.valor}
      <button onclick="remover(${i})">Excluir</button>
    `;

    if (d.comprovante) {
      const img = document.createElement("img");
      img.src = d.comprovante;
      galeria.appendChild(img);
    }

    d.tipo === "entrada" ? entradas += d.valor : saidas += d.valor;

    lista.appendChild(li);
  });

  total.innerText = (entradas - saidas).toFixed(2);

  atualizarGrafico(entradas, saidas);
}

function remover(i) {
  dados.splice(i,1);
  salvar();
  atualizarTela();
}

function atualizarGrafico(e,s) {
  const ctx = document.getElementById("grafico").getContext("2d");

  if (grafico) grafico.destroy();

  grafico = new Chart(ctx,{
    type:"bar",
    data:{
      labels:["Entradas","Saídas"],
      datasets:[{
        data:[e,s],
        backgroundColor:["#ff69b4","#D3AF37"],
        borderRadius:10
      }]
    }
  });
}

atualizarTela();