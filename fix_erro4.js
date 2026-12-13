const fs = require('fs');
let content = fs.readFileSync('SUPABASE_CORRECAO_ONLINE.sql', 'utf8');

const oldSection = `-- 6.7. RPC para obter URL assinada de armazenamento privado
-- Frontend usa isto para acessar post-private, thumbnails, etc. sem expor URLs públicas
CREATE OR REPLACE FUNCTION public.get_signed_url(
    p_bucket_id TEXT,
    p_object_path TEXT,
    p_expires_in INTEGER DEFAULT 3600 -- segundos, padrão 1 hora
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_is_admin BOOLEAN;
    v_signed_url TEXT;
    v_post_author UUID;
    v_can_access BOOLEAN := FALSE;
BEGIN
    -- Verificar se bucket existe e é privado
    IF p_bucket_id NOT IN ('post-images', 'post-videos', 'thumbnails', 'post-private') THEN
        RAISE EXCEPTION 'Bucket não suportado para URLs assinadas: %', p_bucket_id;
    END IF;

    -- Verificar permissão de acesso
    IF session_user = 'postgres' THEN
        v_is_admin := TRUE;
        v_can_access := TRUE;
    ELSIF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
        v_can_access := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());

        -- Verificar se é autor do post (via post_media)
        SELECT p.author_id INTO v_post_author
        FROM public.post_media pm
        JOIN public.posts p ON p.id = pm.post_id
        WHERE pm.bucket_id = p_bucket_id
        AND pm.object_path = p_object_path
        LIMIT 1;

        IF v_post_author IS NOT NULL AND v_post_author = auth.uid() THEN
            v_can_access := TRUE;
        ELSIF v_is_admin THEN
            v_can_access := TRUE;
        END IF;
    END IF;

    IF NOT v_can_access THEN
        RAISE EXCEPTION 'Acesso negado: você não tem permissão para acessar este arquivo';
    END IF;

    -- Gerar URL assinada usando storage.create_signed_url
    SELECT storage.create_signed_url(p_bucket_id, p_object_path, p_expires_in) INTO v_signed_url;

    IF v_signed_url IS NULL THEN
        RAISE EXCEPTION 'Não foi possível gerar URL assinada para %/%', p_bucket_id, p_object_path;
    END IF;

    RETURN v_signed_url;
END;
$$;

REVOKE ALL ON FUNCTION public.get_signed_url(TEXT, TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_signed_url(TEXT, TEXT, INTEGER) TO authenticated, admin;

-- 6.8. RPC para incrementar link click (frontend chama via RPC)`;

const newSection = `-- 6.7. REMOVIDO: RPC get_signed_url (ERRO 4 CORRIGIDO)
-- O frontend DEVE usar o cliente Supabase nativo para URLs assinadas:
--   const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn)
-- As políticas RLS do storage (bucket policies) controlam o acesso.
-- Buckets privados (post-images, post-videos, thumbnails, post-private) permitem
-- createSignedUrl apenas para usuários com permissão SELECT no objeto (autor do arquivo).
-- Ver seção de STORAGE POLICIES para políticas de acesso assinado.

-- 6.8. RPC para incrementar link click (frontend chama via RPC)`;

if (content.includes(oldSection)) {
    content = content.replace(oldSection, newSection);
    console.log('Fixed ERRO 4: Removed get_signed_url RPC');
} else {
    console.log('Old section not found');
    // Debug: find what's there
    const idx = content.indexOf('-- 6.7. RPC para obter URL assinada');
    if (idx !== -1) {
        console.log('Found at index:', idx);
        console.log('Context:', content.substring(idx, idx + 200));
    }
}

fs.writeFileSync('SUPABASE_CORRECAO_ONLINE.sql', content);
console.log('Done');