// calc.js — Calculator language with variables, functions, conditionals

// Tokenizer
function tokenize(input) {
  const tokens = [];
  let i = 0;
  while (i < input.length) {
    if (/\s/.test(input[i])) { i++; continue; }
    if (/\d/.test(input[i]) || (input[i] === '.' && /\d/.test(input[i + 1]))) {
      let num = '';
      while (i < input.length && (/\d/.test(input[i]) || input[i] === '.')) num += input[i++];
      tokens.push({ type: 'number', value: parseFloat(num) });
      continue;
    }
    if (/[a-zA-Z_]/.test(input[i])) {
      let id = '';
      while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) id += input[i++];
      const keywords = ['let', 'fn', 'if', 'else', 'true', 'false', 'return'];
      tokens.push({ type: keywords.includes(id) ? id : 'ident', value: id });
      continue;
    }
    const twoChar = input.slice(i, i + 2);
    if (['==', '!=', '<=', '>=', '&&', '||', '=>', '**'].includes(twoChar)) {
      tokens.push({ type: 'op', value: twoChar }); i += 2; continue;
    }
    tokens.push({ type: 'op', value: input[i] }); i++;
  }
  return tokens;
}

// Parser — builds AST
function parse(tokens) {
  let pos = 0;
  const peek = () => tokens[pos];
  const eat = (type, value) => {
    const t = tokens[pos];
    if (type && t?.type !== type) throw new Error(`Expected ${type}, got ${t?.type}`);
    if (value && t?.value !== value) throw new Error(`Expected ${value}, got ${t?.value}`);
    pos++;
    return t;
  };

  function parseExpr() {
    if (peek()?.type === 'let') return parseLet();
    if (peek()?.type === 'fn') return parseFn();
    if (peek()?.type === 'if') return parseIf();
    return parseOr();
  }

  function parseLet() {
    eat('let'); const name = eat('ident').value; eat('op', '='); const value = parseExpr();
    return { type: 'let', name, value };
  }

  function parseFn() {
    eat('fn');
    const params = [];
    eat('op', '(');
    while (peek()?.value !== ')') {
      if (params.length > 0) eat('op', ',');
      params.push(eat('ident').value);
    }
    eat('op', ')');
    eat('op', '=>') || eat('op', '{');
    const body = parseExpr();
    return { type: 'fn', params, body };
  }

  function parseIf() {
    eat('if'); eat('op', '('); const cond = parseExpr(); eat('op', ')');
    const then = parseExpr();
    let elseExpr = null;
    if (peek()?.type === 'else') { eat('else'); elseExpr = parseExpr(); }
    return { type: 'if', cond, then, else: elseExpr };
  }

  function parseOr() { let left = parseAnd(); while (peek()?.value === '||') { eat('op'); left = { type: 'binary', op: '||', left, right: parseAnd() }; } return left; }
  function parseAnd() { let left = parseComparison(); while (peek()?.value === '&&') { eat('op'); left = { type: 'binary', op: '&&', left, right: parseComparison() }; } return left; }
  function parseComparison() { let left = parseAdd(); const ops = ['==', '!=', '<', '>', '<=', '>=']; while (ops.includes(peek()?.value)) { const op = eat('op').value; left = { type: 'binary', op, left, right: parseAdd() }; } return left; }
  function parseAdd() { let left = parseMul(); while (peek()?.value === '+' || peek()?.value === '-') { const op = eat('op').value; left = { type: 'binary', op, left, right: parseMul() }; } return left; }
  function parseMul() { let left = parsePow(); while (peek()?.value === '*' || peek()?.value === '/' || peek()?.value === '%') { const op = eat('op').value; left = { type: 'binary', op, left, right: parsePow() }; } return left; }
  function parsePow() { let left = parseUnary(); while (peek()?.value === '**') { eat('op'); left = { type: 'binary', op: '**', left, right: parseUnary() }; } return left; }

  function parseUnary() {
    if (peek()?.value === '-') { eat('op'); return { type: 'unary', op: '-', expr: parseUnary() }; }
    if (peek()?.value === '!') { eat('op'); return { type: 'unary', op: '!', expr: parseUnary() }; }
    return parseCall();
  }

  function parseCall() {
    let expr = parsePrimary();
    while (peek()?.value === '(') {
      eat('op', '(');
      const args = [];
      while (peek()?.value !== ')') { if (args.length > 0) eat('op', ','); args.push(parseExpr()); }
      eat('op', ')');
      expr = { type: 'call', fn: expr, args };
    }
    return expr;
  }

  function parsePrimary() {
    if (peek()?.type === 'number') return { type: 'number', value: eat('number').value };
    if (peek()?.type === 'true') { eat('true'); return { type: 'boolean', value: true }; }
    if (peek()?.type === 'false') { eat('false'); return { type: 'boolean', value: false }; }
    if (peek()?.type === 'ident') return { type: 'ident', name: eat('ident').value };
    if (peek()?.value === '(') { eat('op', '('); const expr = parseExpr(); eat('op', ')'); return expr; }
    throw new Error(`Unexpected: ${JSON.stringify(peek())}`);
  }

  return parseExpr();
}

// Evaluator
function evaluate(node, env) {
  switch (node.type) {
    case 'number': case 'boolean': return node.value;
    case 'ident': {
      if (env.has(node.name)) return env.get(node.name);
      throw new Error(`Undefined: ${node.name}`);
    }
    case 'let': {
      const value = evaluate(node.value, env);
      env.set(node.name, value);
      return value;
    }
    case 'fn': return { type: 'closure', params: node.params, body: node.body, env: new Map(env) };
    case 'call': {
      const fn = evaluate(node.fn, env);
      const args = node.args.map(a => evaluate(a, env));
      if (typeof fn === 'function') return fn(...args);
      if (fn?.type === 'closure') {
        const callEnv = new Map(fn.env);
        for (let i = 0; i < fn.params.length; i++) callEnv.set(fn.params[i], args[i]);
        return evaluate(fn.body, callEnv);
      }
      throw new Error('Not a function');
    }
    case 'if': {
      const cond = evaluate(node.cond, env);
      return cond ? evaluate(node.then, env) : (node.else ? evaluate(node.else, env) : null);
    }
    case 'unary': {
      const val = evaluate(node.expr, env);
      if (node.op === '-') return -val;
      if (node.op === '!') return !val;
    }
    case 'binary': {
      const l = evaluate(node.left, env), r = evaluate(node.right, env);
      switch (node.op) {
        case '+': return l + r; case '-': return l - r; case '*': return l * r; case '/': return l / r; case '%': return l % r; case '**': return l ** r;
        case '==': return l === r; case '!=': return l !== r;
        case '<': return l < r; case '>': return l > r; case '<=': return l <= r; case '>=': return l >= r;
        case '&&': return l && r; case '||': return l || r;
      }
    }
  }
}

export function createEnv() {
  const env = new Map();
  env.set('abs', Math.abs);
  env.set('sqrt', Math.sqrt);
  env.set('floor', Math.floor);
  env.set('ceil', Math.ceil);
  env.set('round', Math.round);
  env.set('min', Math.min);
  env.set('max', Math.max);
  env.set('PI', Math.PI);
  env.set('E', Math.E);
  env.set('sin', Math.sin);
  env.set('cos', Math.cos);
  env.set('log', Math.log);
  env.set('pow', Math.pow);
  return env;
}

export function calc(input, env) {
  if (!env) env = createEnv();
  const tokens = tokenize(input);
  const ast = parse(tokens);
  return evaluate(ast, env);
}

export function createSession() {
  const env = createEnv();
  return {
    eval: (input) => calc(input, env),
    env,
  };
}
