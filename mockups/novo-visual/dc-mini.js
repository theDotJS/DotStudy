// Runtime mínimo para as telas interativas do mockup (quiz, mapa da trilha, notificações).
// As telas foram desenhadas numa ferramenta de design em canvas, num formato com marcações
// {{valor}}, <sc-for> (repetição) e <sc-if> (condição). Este arquivo interpreta essas
// marcações no navegador, sem dependências, para o HTML abrir direto no GitHub Pages.
// Não é código do app: serve só para revisar o mockup.
(function () {
  "use strict";

  var INTEIRO = /^\{\{\s*([^}]+?)\s*\}\}$/;
  var PARTE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var HTML_NS = "http://www.w3.org/1999/xhtml";
  var componente, molde, raiz;

  function DCLogic(props) {
    this.props = props || {};
    this.state = {};
  }
  DCLogic.prototype.setState = function (parcial) {
    var novo = typeof parcial === "function" ? parcial(this.state) : parcial;
    Object.assign(this.state, novo);
    desenhar();
  };
  DCLogic.prototype.forceUpdate = function () {
    desenhar();
  };
  window.DCLogic = DCLogic;

  // Lê "a.b.c" no escopo atual. Aceita os literais true, false, null e números.
  function ler(escopo, caminho) {
    caminho = caminho.trim();
    if (caminho === "true") return true;
    if (caminho === "false") return false;
    if (caminho === "null") return null;
    if (/^-?\d+(\.\d+)?$/.test(caminho)) return Number(caminho);
    return caminho.split(".").reduce(function (obj, chave) {
      return obj == null ? undefined : obj[chave];
    }, escopo);
  }

  function interpolar(texto, escopo) {
    return texto.replace(PARTE, function (_, caminho) {
      var valor = ler(escopo, caminho);
      return valor == null ? "" : String(valor);
    });
  }

  function processar(no, escopo, destino) {
    if (no.nodeType === 3) {
      destino.appendChild(document.createTextNode(interpolar(no.nodeValue, escopo)));
      return;
    }
    if (no.nodeType !== 1) return;

    var tag = no.localName;
    if (tag === "sc-for") {
      var achado = (no.getAttribute("list") || "").match(INTEIRO);
      var lista = (achado && ler(escopo, achado[1])) || [];
      var nome = no.getAttribute("as") || "item";
      lista.forEach(function (item, indice) {
        var interno = Object.assign({}, escopo);
        interno[nome] = item;
        interno.$index = indice;
        no.childNodes.forEach(function (filho) {
          processar(filho, interno, destino);
        });
      });
      return;
    }
    if (tag === "sc-if") {
      var condicao = (no.getAttribute("value") || "").match(INTEIRO);
      if (condicao && ler(escopo, condicao[1])) {
        no.childNodes.forEach(function (filho) {
          processar(filho, escopo, destino);
        });
      }
      return;
    }

    var el =
      no.namespaceURI === HTML_NS ? document.createElement(tag) : document.createElementNS(no.namespaceURI, no.tagName);
    Array.prototype.forEach.call(no.attributes, function (atributo) {
      if (atributo.name.indexOf("hint-") === 0) return;
      var inteiro = atributo.value.match(INTEIRO);
      if (inteiro && atributo.name.indexOf("on") === 0) {
        var funcao = ler(escopo, inteiro[1]);
        if (typeof funcao === "function") el.addEventListener(atributo.name.slice(2), funcao);
        return;
      }
      if (inteiro) {
        var valor = ler(escopo, inteiro[1]);
        if (valor == null || valor === false) return;
        el.setAttribute(atributo.name, String(valor));
        return;
      }
      el.setAttribute(atributo.name, interpolar(atributo.value, escopo));
    });
    no.childNodes.forEach(function (filho) {
      processar(filho, escopo, el);
    });
    destino.appendChild(el);
  }

  function desenhar() {
    var valores = componente.renderVals();
    var fragmento = document.createDocumentFragment();
    molde.content.childNodes.forEach(function (filho) {
      processar(filho, valores, fragmento);
    });
    raiz.replaceChildren(fragmento);
  }

  function iniciar() {
    molde = document.getElementById("dc-molde");
    raiz = document.getElementById("dc-raiz");
    var codigo = document.getElementById("dc-logica").textContent;
    var Classe = new Function("DCLogic", codigo + "\nreturn Component;")(DCLogic);
    componente = new Classe({});
    desenhar();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
