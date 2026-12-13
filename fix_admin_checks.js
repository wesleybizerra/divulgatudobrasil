const fs = require('fs');
let content = fs.readFileSync('SUPABASE_CORRECAO_ONLINE.sql', 'utf8');

const oldPattern = `    IF session_user = 'postgres' THEN
        v_is_admin := TRUE;
    ELSIF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF.`;

const newPattern = `    -- ERRO 2 CORRIGIDO: Verificar se é admin (apenas via is_admin, sem bypass session_user='postgres')
    IF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF.`;

content = content.split(oldPattern).join(newPattern);

fs.writeFileSync('SUPABASE_CORRECAO_ONLINE.sql', content);
console.log('Fixed admin checks');