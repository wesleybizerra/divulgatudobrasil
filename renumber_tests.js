const fs = require('fs');
let content = fs.readFileSync('SUPABASE_TESTES_ONLINE.sql', 'utf8');

// Renumber subsequent tests: 36->37, 37->38, 38->39, 39->40, 40->41, 41->42, 42->43, 43->44, 44->45
const renumberMap = {
    'TESTE 36:': 'TESTE 37:',
    'TESTE 37:': 'TESTE 38:',
    'TESTE 38:': 'TESTE 39:',
    'TESTE 39:': 'TESTE 40:',
    'TESTE 40:': 'TESTE 41:',
    'TESTE 41:': 'TESTE 42:',
    'TESTE 42:': 'TESTE 43:',
    'TESTE 43:': 'TESTE 44:',
    'TESTE 44:': 'TESTE 45:',
    "'TESTE 36:": "'TESTE 37:",
    "'TESTE 37:": "'TESTE 38:",
    "'TESTE 38:": "'TESTE 39:",
    "'TESTE 39:": "'TESTE 40:",
    "'TESTE 40:": "'TESTE 41:",
    "'TESTE 41:": "'TESTE 42:",
    "'TESTE 42:": "'TESTE 43:",
    "'TESTE 43:": "'TESTE 44:",
    "'TESTE 44:": "'TESTE 45:",
};

for (const [oldNum, newNum] of Object.entries(renumberMap)) {
    content = content.split(oldNum).join(newNum);
}

fs.writeFileSync('SUPABASE_TESTES_ONLINE.sql', content);
console.log('Renumbered tests');