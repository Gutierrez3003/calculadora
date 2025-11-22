const display = document.getElementById('display');
display.textContent = '0';

// ===============================================
// FUNÇÕES DE INTERFACE
// ===============================================
function adicionarNumero(num) {
    if (display.textContent === '0' || display.textContent === 'Erro') {
        display.textContent = num;
    } else {
        display.textContent += num;
    }
}

function adicionarPonto() {
    const ultimoNumero = display.textContent.split(/[\+\−×÷\(\)]/).pop();
    if (ultimoNumero === '' || !ultimoNumero.includes('.')) {
        if (display.textContent === '0' || display.textContent === 'Erro') {
            display.textContent = '0.';
        } else if (/[+\−×÷]$/.test(display.textContent)) {
            display.textContent += '0.';
        } else {
            display.textContent += '.';
        }
    }
}

function adicionarOperador(op) {
    const ultimo = display.textContent.slice(-1);
    const operadores = '+-×÷';
    if (operadores.includes(ultimo)) {
        display.textContent = display.textContent.slice(0, -1) + op;
    } else if (display.textContent !== '0' && display.textContent !== 'Erro') {
        display.textContent += op;
    }
}

function adicionarParenteses(par) {
    const ultimo = display.textContent.slice(-1);
    const abre = display.textContent.split('(').length;
    const fecha = display.textContent.split(')').length;

    if (par === '(') {
        display.textContent += '(';
    } else if (par === ')' && abre > fecha && !/[0-9\.\)]$/.test(display.textContent)) {
        display.textContent += ')';
    } else if (par === ')' && abre > fecha) {
        display.textContent += ')';
    }
}

function limparDisplay() {
    display.textContent = '0';
}

function apagarUltimo() {
    if (display.textContent.length === 1 || display.textContent === 'Erro') {
        display.textContent = '0';
    } else {
        display.textContent = display.textContent.slice(0, -1);
    }
}

// ===============================================
// PARSER MANUAL 100% SEGURO COM PARÊNTESES
// ===============================================
function calcular() {
    const expr = display.textContent.trim();
    if (!expr || expr === '0') return;

    try {
        const resultado = avaliarExpressao(expr);

        if (!isFinite(resultado)) throw new Error('Divisão por zero');

        display.textContent = resultado === Math.floor(resultado)
            ? resultado
            : Number(resultado.toFixed(10));
    } catch (e) {
        display.textContent = 'Erro';
        setTimeout(limparDisplay, 1500);
    }
}

function avaliarExpressao(expr) {
    expr = expr.replace(/\s/g, '')
               .replace(/×/g, '*')
               .replace(/÷/g, '/')
               .replace(/−/g, '-');

    const tokens = tokenizar(expr);
    const pos = { index: 0 };
    const resultado = parseExpressao(tokens, pos);

    if (pos.index < tokens.length) throw new Error('Expressão inválida');
    return resultado;
}

function tokenizar(expr) {
    const tokens = [];
    let num = '';

    for (let i = 0; i < expr.length; i++) {
        const c = expr[i];
        if ('0123456789.'.includes(c)) {
            num += c;
        } else {
            if (num) { tokens.push(num); num = ''; }
            if ('+-*/()'.includes(c)) {
                tokens.push(c);
            } else {
                throw new Error('Caractere inválido');
            }
        }
    }
    if (num) tokens.push(num);
    return tokens;
}

function parseExpressao(t, p) {
    let res = parseTermo(t, p);
    while (p.index < t.length && (t[p.index] === '+' || t[p.index] === '-')) {
        const op = t[p.index++];
        const termo = parseTermo(t, p);
        res = op === '+' ? res + termo : res - termo;
    }
    return res;
}

function parseTermo(t, p) {
    let res = parseFator(t, p);
    while (p.index < t.length && (t[p.index] === '*' || t[p.index] === '/')) {
        const op = t[p.index++];
        const fator = parseFator(t, p);
        if (op === '*' ) res *= fator;
        else if (fator === 0) throw new Error('Divisão por zero');
        else res /= fator;
    }
    return res;
}

function parseFator(t, p) {
    const token = t[p.index];

    if (token === '+' || token === '-') {
        p.index++;
        return token === '+' ? parseFator(t, p) : -parseFator(t, p);
    }

    if (token === '(') {
        p.index++;
        const valor = parseExpressao(t, p);
        if (t[p.index] !== ')') throw new Error('Parêntese não fechado');
        p.index++;
        return valor;
    }

    if (!isNaN(token)) {
        p.index++;
        return parseFloat(token);
    }

    throw new Error('Inválido');
}

// ===============================================
// SUPORTE COMPLETO AO TECLADO
// ===============================================
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') adicionarNumero(e.key);
    if (e.key === '.') adicionarPonto();
    if ('+-*/'.includes(e.key)) {
        const op = e.key === '*' ? '×' : e.key === '/' ? '÷' : e.key === '-' ? '−' : e.key;
        adicionarOperador(op);
    }
    if (e.key === '(') adicionarParenteses('(');
    if (e.key === ')') adicionarParenteses(')');
    if (e.key === 'Enter' || e.key === '=') calcular();
    if (e.key === 'Backspace') apagarUltimo();
    if (e.key === 'Escape') limparDisplay();
});