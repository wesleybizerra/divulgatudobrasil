const fs = require('fs');
let content = fs.readFileSync('SUPABASE_CORRECAO_ONLINE.sql', 'utf8');

// Fix all occurrences of the session_user = 'postgres' pattern
// Pattern 1: The IF block
const oldBlock1 = `    IF session_user = 'postgres' THEN
        v_is_admin := TRUE;
    ELSIF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF;`;

const newBlock1 = `    -- ERRO 2 CORRIGIDO: Verificar se é admin (apenas via is_admin, sem bypass session_user='postgres')
    IF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF;`;

// Replace all occurrences
let count = 0;
while (content.includes(oldBlock1)) {
    content = content.replace(oldBlock1, newBlock1);
    count++;
}

console.log(`Replaced ${count} admin check blocks`);

// Fix GRANT TO admin -> GRANT TO authenticated for admin RPCs
const grantPatterns = [
    'GRANT EXECUTE ON FUNCTION public.admin_moderate_post(UUID, TEXT, TEXT, TIMESTAMPTZ) TO admin;',
    'GRANT EXECUTE ON FUNCTION public.admin_moderate_comment(UUID, TEXT, TEXT) TO admin;',
    'GRANT EXECUTE ON FUNCTION public.admin_manage_user(UUID, TEXT, TEXT, TEXT) TO admin;',
    'GRANT EXECUTE ON FUNCTION public.admin_resolve_report(UUID, TEXT, TEXT) TO admin;',
    'GRANT EXECUTE ON FUNCTION public.admin_manage_category(TEXT, UUID, TEXT, TEXT, TEXT, TEXT, TEXT, UUID, BOOLEAN, INTEGER) TO admin;',
    'GRANT EXECUTE ON FUNCTION public.admin_manage_tag(TEXT, UUID, TEXT, TEXT, TEXT, BOOLEAN) TO admin;'
];

grantPatterns.forEach(pattern => {
    const newPattern = pattern.replace(' TO admin;', ' TO authenticated;');
    if (content.includes(pattern)) {
        content = content.replace(pattern, newPattern);
        console.log(`Fixed grant: ${pattern.substring(0, 60)}...`);
    }
});

fs.writeFileSync('SUPABASE_CORRECAO_ONLINE.sql', content);
console.log('All fixes applied');