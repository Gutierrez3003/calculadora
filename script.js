const display = document.getElementById('display');

function adicionarNumero(numero) {
    display.value += numero;
}

function adicionarOperador(operador) {
    if (display.value !== '' && !isNaN(display.value.slice(-1))) {
        display.value += operador;
    }
}

function adicionarPonto(ponto) {
    if (!display.value.includes('.') || isNaN(display.value.slice(-1))) {
        display.value += ponto;
    }
}

function limparDisplay() {
    display.value = '';
}

function apagarUltimo() {
    display.value = display.value.slice(0, -1);
}

function calcular() {
    try {
        display.value = eval(display.value);
    } catch (error) {
        display.value = 'Erro';
        setTimeout(limparDisplay, 1500);
    }
}