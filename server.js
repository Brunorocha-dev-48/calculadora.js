class Calculadora {
  constructor(visor) {
    this.visor = visor;
    this.expressao = "";
    this.mostrandoResultado = false;
  }

  atualizarVisor() {
    this.visor.value = this.expressao;
    this.visor.classList.toggle("resultado", this.mostrandoResultado);
  }

  adicionar(valor) {
    const ehOperador = ["+", "-", "x", "/"].includes(valor);

    if (this.mostrandoResultado) {
      // Depois do =: operador continua a conta, número novo começa do zero
      if (!ehOperador) {
        this.expressao = "";
      }
      this.mostrandoResultado = false;
    }

    const ultimo = this.expressao.slice(-1);
    const ultimoEhOperador = ["+", "-", "x", "/"].includes(ultimo);

    // Não começa com operador (exceto -)
    if (this.expressao === "" && ehOperador && valor !== "-") return;

    // Evita dois operadores seguidos: troca o anterior
    if (ehOperador && ultimoEhOperador) {
      this.expressao = this.expressao.slice(0, -1) + valor;
      this.atualizarVisor();
      return;
    }

    // Evita dois pontos no mesmo número
    if (valor === ".") {
      const partes = this.expressao.split(/[+\-x/]/);
      if (partes[partes.length - 1].includes(".")) return;
    }

    this.expressao += valor;
    this.atualizarVisor();
  }

  limpar() {
    this.expressao = "";
    this.mostrandoResultado = false;
    this.atualizarVisor();
  }

  calcular() {
    if (this.expressao === "") return;

    // Remove operador sobrando no final
    let conta = this.expressao.replace(/[+\-x/]$/, "");
    if (conta === "") return;

    // Troca o x por * para o JavaScript entender
    conta = conta.replace(/x/g, "*");

    try {
      let resultado = Function('"use strict"; return (' + conta + ")")();

      if (!isFinite(resultado)) {
        this.expressao = "Erro";
        this.mostrandoResultado = true;
        this.atualizarVisor();
        this.expressao = "";
        return;
      }

      // Evita números como 0.30000000000000004
      resultado = parseFloat(resultado.toFixed(10));

      this.expressao = String(resultado);
      this.mostrandoResultado = true;
      this.atualizarVisor();
    } catch (erro) {
      this.expressao = "Erro";
      this.mostrandoResultado = true;
      this.atualizarVisor();
      this.expressao = "";
    }
  }
}

const visor = document.getElementById("visor");
const calculadora = new Calculadora(visor);

document.querySelectorAll(".botoes button").forEach((botao) => {
  botao.addEventListener("click", () => {
    const acao = botao.dataset.acao;
    const valor = botao.dataset.valor;

    if (acao === "limpar") {
      calculadora.limpar();
    } else if (acao === "igual") {
      calculadora.calcular();
    } else {
      calculadora.adicionar(valor);
    }
  });
});