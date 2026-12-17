// ELEMENTOS PRINCIPAIS

const editor = document.querySelector("#editor");

const newsletter = document.querySelector("#newsletter");

const galeria = document.querySelector("#galeria");

const logo = document.querySelector("#logo");

const logoTexto = document.querySelector("#logoTexto");

const cor = document.querySelector("#cor");

let fotos = [];

// EVITAR ENVIO DO FORMULÁRIO

editor.addEventListener("submit", function (event) {
  event.preventDefault();
});

// ATUALIZAR TEXTOS AO VIVO

function atualizarNewsletter() {

  const elementos = document.querySelectorAll("[data-campo]");

  elementos.forEach(function (elemento) {

    const nome = elemento.dataset.campo;

    const campo = editor.elements.namedItem(nome);

    if (campo) {
      elemento.textContent = campo.value;
    }

  });

  newsletter.style.setProperty("--cor", cor.value);

  logo.alt = "Logo " + editor.elements.marca.value;


}

editor.addEventListener("input", atualizarNewsletter);

cor.addEventListener("input", atualizarNewsletter);

// LOGO SPRAL

function mostrarLogo() {

  logo.hidden = false;

  logoTexto.hidden = true;

}

function mostrarNome() {

  logo.hidden = true;

  logoTexto.hidden = false;

}

logo.addEventListener("load", mostrarLogo);

logo.addEventListener("error", mostrarNome);

if (logo.complete) {

  if (logo.naturalWidth > 0) {
    mostrarLogo();
  } else {
    mostrarNome();
  }

}

// CARREGAR LOGO

document.querySelector("#logoUpload")
  .addEventListener("change", function (event) {

    const arquivo = event.target.files[0];

    if (!arquivo) return;

    const leitor = new FileReader();

    leitor.onload = function () {

      logo.src = leitor.result;

      mostrarLogo();

    };

    leitor.readAsDataURL(arquivo);

  });

// FUNÇÃO PARA CRIAR ALÇAS

function criarAlca(elemento, classe, titulo, iniciar) {

  const alca = document.createElement("button");

  alca.type = "button";

  alca.className = "controle " + classe;

  alca.textContent = "⤢";

  alca.title = titulo;

  alca.setAttribute("aria-label", titulo);

  alca.addEventListener("pointerdown", function (event) {

    event.preventDefault();

    event.stopPropagation();

    const inicioX = event.clientX;

    const inicioY = event.clientY;

    const mover = iniciar();

    alca.setPointerCapture(event.pointerId);

    alca.onpointermove = function (movimento) {

      const distanciaX = movimento.clientX - inicioX;

      const distanciaY = movimento.clientY - inicioY;

      mover(distanciaX, distanciaY);

    };

    alca.onpointerup = function () {

      alca.onpointermove = null;

    };

    alca.onpointercancel = function () {

      alca.onpointermove = null;

    };

  });

  elemento.appendChild(alca);

  return alca;

}

// REDIMENSIONAR TEXTOS

document.querySelectorAll(".redimensionavel")
  .forEach(function (elemento) {

    criarAlca(
      elemento,
      "alca-texto",
      "Arraste para mudar o tamanho do texto",

      function () {

        const tamanhoInicial = parseFloat(
          getComputedStyle(elemento).fontSize
        );

        const minimo = Number(elemento.dataset.min);

        const maximo = Number(elemento.dataset.max);

        return function (distanciaX) {

          let tamanho = tamanhoInicial + distanciaX * 0.3;

          tamanho = Math.max(
            minimo,
            Math.min(maximo, tamanho)
          );

          elemento.style.fontSize =
            Math.round(tamanho) + "px";

        };

      }

    );

  });

// LER IMAGEM DO COMPUTADOR

function lerImagem(arquivo) {

  return new Promise(function (resolve, reject) {

    const leitor = new FileReader();

    leitor.onload = function () {

      resolve({

        nome: arquivo.name,

        src: leitor.result,

        tamanho: 100

      });

    };

    leitor.onerror = reject;

    leitor.readAsDataURL(arquivo);

  });

}

// ADICIONAR FOTOS

async function adicionarFotos(arquivos) {

  const imagens = Array.from(arquivos)
    .filter(function (arquivo) {

      return arquivo.type.startsWith("image/");

    });

  try {

    const novasFotos = await Promise.all(
      imagens.map(lerImagem)
    );

    fotos.push(...novasFotos);

    mostrarFotos();

  } catch (erro) {

    alert("Não foi possível carregar uma das imagens.");

  }

}

// MOSTRAR FOTOS NA NEWSLETTER

function mostrarFotos() {

  galeria.replaceChildren();

  fotos.forEach(function (foto, indice) {

    const figura = document.createElement("figure");

    figura.className = "foto";

    figura.draggable = true;

    figura.style.width = foto.tamanho + "%";

    const imagem = document.createElement("img");

    imagem.src = foto.src;

    imagem.alt = foto.nome;

    imagem.draggable = false;

    figura.appendChild(imagem);

    // BOTÃO EXCLUIR

    const excluir = document.createElement("button");

    excluir.type = "button";

    excluir.className = "controle excluir-foto";

    excluir.textContent = "×";

    excluir.title = "Excluir foto";

    excluir.addEventListener("click", function () {

      fotos.splice(indice, 1);

      mostrarFotos();

    });

    figura.appendChild(excluir);

    // REDIMENSIONAR FOTO ARRASTANDO

    criarAlca(
      figura,

      "alca-foto",

      "Arraste para diminuir ou aumentar a foto",

      function () {

        const tamanhoInicial = foto.tamanho;

        const larguraInicial =
          figura.getBoundingClientRect().width;

        return function (distanciaX) {

          let tamanho =
            tamanhoInicial +
            (distanciaX / larguraInicial) * tamanhoInicial;

          tamanho = Math.max(
            25,
            Math.min(100, tamanho)
          );

          foto.tamanho = Math.round(tamanho);

          figura.style.width = foto.tamanho + "%";

        };

      }

    );

    // ARRASTAR FOTO DENTRO DA NEWSLETTER

    figura.addEventListener("dragstart", function (event) {

      event.dataTransfer.setData(
        "application/x-foto",
        String(indice)
      );

    });

    figura.addEventListener("dragover", function (event) {

      if (
        event.dataTransfer.types.includes("application/x-foto")
      ) {

        event.preventDefault();

      }

    });

    // MUDAR A ORDEM DAS FOTOS

    figura.addEventListener("drop", function (event) {

      const origem = event.dataTransfer.getData(
        "application/x-foto"
      );

      if (origem === "") return;

      event.preventDefault();

      event.stopPropagation();

      const indiceOrigem = Number(origem);

      if (
        indiceOrigem < 0 ||
        indiceOrigem >= fotos.length ||
        indiceOrigem === indice
      ) {
        return;
      }

      const fotoMovida = fotos.splice(
        indiceOrigem,
        1
      )[0];

      fotos.splice(indice, 0, fotoMovida);

      mostrarFotos();

    });

    galeria.appendChild(figura);

  });

}

// ESCOLHER FOTOS PELO BOTÃO

document.querySelector("#fotosUpload")
  .addEventListener("change", function (event) {

    adicionarFotos(event.target.files);

    event.target.value = "";

  });

// ARRASTAR ARQUIVOS DO COMPUTADOR

newsletter.addEventListener("dragover", function (event) {

  if (event.dataTransfer.types.includes("Files")) {

    event.preventDefault();

    newsletter.classList.add("soltar");

  }

});

newsletter.addEventListener("dragleave", function (event) {

  if (!newsletter.contains(event.relatedTarget)) {

    newsletter.classList.remove("soltar");

  }

});

newsletter.addEventListener("drop", function (event) {

  newsletter.classList.remove("soltar");

  if (event.dataTransfer.files.length > 0) {

    event.preventDefault();

    adicionarFotos(event.dataTransfer.files);

  }

});

// CONVERTER LOGO PARA EXPORTAÇÃO

function logoEmBase64() {

  if (logo.src.startsWith("data:")) {

    return logo.src;

  }

  if (!logo.naturalWidth) {

    return "";

  }

  const canvas = document.createElement("canvas");

  canvas.width = logo.naturalWidth;

  canvas.height = logo.naturalHeight;

  const contexto = canvas.getContext("2d");

  contexto.drawImage(logo, 0, 0);

  return canvas.toDataURL("image/png");

}

// COPIAR ESTILOS PARA O HTML EXPORTADO

function copiarEstilos(original, copia) {

  const estilos = getComputedStyle(original);

  const propriedades = [

    "display",
    "position",
    "box-sizing",

    "width",
    "max-width",
    "height",

    "margin-top",
    "margin-right",
    "margin-bottom",
    "margin-left",

    "padding-top",
    "padding-right",
    "padding-bottom",
    "padding-left",

    "background-color",
    "color",

    "font-family",
    "font-size",
    "font-weight",
    "font-style",
    "line-height",

    "text-align",
    "text-decoration",
    "white-space",

    "border-top",
    "border-bottom",

    "grid-template-columns",
    "grid-column",

    "gap"

  ];

  propriedades.forEach(function (propriedade) {

    copia.style.setProperty(
      propriedade,
      estilos.getPropertyValue(propriedade)
    );

  });

  const originais = Array.from(original.children);

  const copias = Array.from(copia.children);

  originais.forEach(function (filho, indice) {

    copiarEstilos(filho, copias[indice]);

  });

}

// EXPORTAR NEWSLETTER EM HTML

document.querySelector("#exportar")
  .addEventListener("click", function () {

    const copia = newsletter.cloneNode(true);

    copiarEstilos(newsletter, copia);

    // REMOVER BOTÕES DE EDIÇÃO

    copia.querySelectorAll(".controle")
      .forEach(function (botao) {

        botao.remove();

      });

    copia.classList.remove("soltar");

    // INCORPORAR LOGO

    if (!logo.hidden) {

      try {

        const imagemLogo = logoEmBase64();

        if (!imagemLogo) {

          alert(
            "Selecione a logo no painel antes de exportar."
          );

          return;

        }

        copia.querySelector("#logo").src = imagemLogo;

      } catch (erro) {

        alert(
          "Selecione a logo SPRAL no painel para incluí-la na exportação."
        );

        return;

      }

    }

    // MONTAR DOCUMENTO FINAL

    const html =

      "<!DOCTYPE html>" +

      '<html lang="pt-PT">' +

      "<head>" +

      '<meta charset="UTF-8">' +

      '<meta name="viewport" content="width=device-width, initial-scale=1">' +

      "<title>Newsletter</title>" +

      "</head>" +

      '<body style="margin:0;background:#efefed;">' +

      copia.outerHTML +

      "</body>" +

      "</html>";

    // DOWNLOAD

    const arquivo = new Blob(
      [html],
      { type: "text/html;charset=utf-8" }
    );

    const url = URL.createObjectURL(arquivo);

    const download = document.createElement("a");

    download.href = url;

    download.download = "newsletter-spral.html";

    download.click();

    setTimeout(function () {

      URL.revokeObjectURL(url);

    }, 1000);

  });

// INICIAR A APLICAÇÃO

atualizarNewsletter();