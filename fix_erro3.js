const fs = require('fs');
let content = fs.readFileSync('SUPABASE_CORRECAO_ONLINE.sql', 'utf8');

const oldFunction = `-- ============================================================================
-- 2.4. PROTEGER UPDATE em post_media: impedir associação de arquivos privados de terceiros
-- ============================================================================
DROP TRIGGER IF EXISTS protect_post_media_fields_update ON public.post_media;

CREATE OR REPLACE FUNCTION public.protect_post_media_fields_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_post_author UUID;
  v_valid_buckets TEXT[] := ARRAY['post-images', 'post-videos', 'thumbnails', 'post-private'];
  v_is_admin BOOLEAN;
BEGIN
  -- auth.uid() pode ser NULL (superuser direto) - tratar como não-admin por segurança
  IF auth.uid() IS NULL THEN
    v_is_admin := FALSE;
  ELSE
    v_is_admin := public.is_admin(auth.uid());
  END IF;

  IF NOT v_is_admin THEN
    -- Validar bucket_id se alterado
    IF NEW.bucket_id IS DISTINCT FROM OLD.bucket_id THEN
      IF NEW.bucket_id IS NOT NULL THEN
        IF NOT (NEW.bucket_id = ANY(v_valid_buckets)) THEN
          RAISE EXCEPTION 'bucket_id inválido: %. Buckets permitidos: %', NEW.bucket_id, v_valid_buckets;
        END IF;
        IF NEW.object_path IS NOT NULL THEN
          IF auth.uid() IS NULL OR (storage.foldername(NEW.object_path))[1] <> auth.uid()::text THEN
            RAISE EXCEPTION 'object_path deve estar na pasta do usuário autenticado';
          END IF;
        END IF;
      END IF;
    END IF;

    -- Validar thumbnail_bucket_id se alterado
    IF NEW.thumbnail_bucket_id IS DISTINCT FROM OLD.thumbnail_bucket_id THEN
      IF NEW.thumbnail_bucket_id IS NOT NULL AND NEW.thumbnail_bucket_id <> 'thumbnails' THEN
        RAISE EXCEPTION 'thumbnail_bucket_id deve ser "thumbnails"';
      END IF;
      IF NEW.thumbnail_object_path IS DISTINCT FROM OLD.thumbnail_object_path THEN
        IF NEW.thumbnail_object_path IS NOT NULL THEN
          IF auth.uid() IS NULL OR (storage.foldername(NEW.thumbnail_object_path))[1] <> auth.uid()::text THEN
            RAISE EXCEPTION 'thumbnail_object_path deve estar na pasta do usuário autenticado';
          END IF;
        END IF;
      END IF;
    END IF;

    -- Impedir mudança de post_id (não permitir associar mídia a outro post)
    IF NEW.post_id IS DISTINCT FROM OLD.post_id THEN
      RAISE EXCEPTION 'Não é permitido alterar post_id de mídia existente';
    END IF;
  END IF;

  -- Validar propriedade do post (mesmo para admin, para evitar acidentes)
  SELECT author_id INTO v_post_author FROM public.posts WHERE id = NEW.post_id;
  IF v_post_author IS NULL THEN
    RAISE EXCEPTION 'Post não encontrado';
  END IF;

  IF NOT v_is_admin AND v_post_author <> auth.uid() THEN
    RAISE EXCEPTION 'Usuário não é autor do post';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_post_media_fields_update
  BEFORE UPDATE ON public.post_media
  FOR EACH ROW EXECUTE FUNCTION public.protect_post_media_fields_update();`;

const newFunction = `-- ============================================================================
-- 2.4. PROTEGER UPDATE em post_media: impedir associação de arquivos privados de terceiros
-- ============================================================================
-- ERRO 3 CORRIGIDO: Validar object_path e thumbnail_object_path independentemente de bucket_id
DROP TRIGGER IF EXISTS protect_post_media_fields_update ON public.post_media;

CREATE OR REPLACE FUNCTION public.protect_post_media_fields_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_post_author UUID;
  v_valid_buckets TEXT[] := ARRAY['post-images', 'post-videos', 'thumbnails', 'post-private'];
  v_is_admin BOOLEAN;
BEGIN
  -- auth.uid() pode ser NULL (superuser direto) - tratar como não-admin por segurança
  IF auth.uid() IS NULL THEN
    v_is_admin := FALSE;
  ELSE
    v_is_admin := public.is_admin(auth.uid());
  END IF;

  IF NOT v_is_admin THEN
    -- Validar bucket_id se alterado
    IF NEW.bucket_id IS DISTINCT FROM OLD.bucket_id THEN
      IF NEW.bucket_id IS NOT NULL THEN
        IF NOT (NEW.bucket_id = ANY(v_valid_buckets)) THEN
          RAISE EXCEPTION 'bucket_id inválido: %. Buckets permitidos: %', NEW.bucket_id, v_valid_buckets;
        END IF;
      END IF;
    END IF;

    -- Validar object_path SEMPRE que for alterado (independente de bucket_id)
    -- ERRO 3: Validar independentemente
    IF NEW.object_path IS DISTINCT FROM OLD.object_path THEN
      IF NEW.object_path IS NOT NULL THEN
        -- Validar bucket_id atual (pode ser OLD ou NEW)
        IF NEW.bucket_id IS NOT NULL AND NOT (NEW.bucket_id = ANY(v_valid_buckets)) THEN
          RAISE EXCEPTION 'bucket_id inválido para object_path: %', NEW.bucket_id;
        END IF;
        IF auth.uid() IS NULL OR (storage.foldername(NEW.object_path))[1] <> auth.uid()::text THEN
          RAISE EXCEPTION 'object_path deve estar na pasta do usuário autenticado';
        END IF;
      END IF;
    END IF;

    -- Validar thumbnail_bucket_id se alterado
    IF NEW.thumbnail_bucket_id IS DISTINCT FROM OLD.thumbnail_bucket_id THEN
      IF NEW.thumbnail_bucket_id IS NOT NULL AND NEW.thumbnail_bucket_id <> 'thumbnails' THEN
        RAISE EXCEPTION 'thumbnail_bucket_id deve ser "thumbnails"';
      END IF;
    END IF;

    -- Validar thumbnail_object_path SEMPRE que for alterado (independente de thumbnail_bucket_id)
    -- ERRO 3: Validar independentemente
    IF NEW.thumbnail_object_path IS DISTINCT FROM OLD.thumbnail_object_path THEN
      IF NEW.thumbnail_object_path IS NOT NULL THEN
        IF NEW.thumbnail_bucket_id IS NOT NULL AND NEW.thumbnail_bucket_id <> 'thumbnails' THEN
          RAISE EXCEPTION 'thumbnail_bucket_id deve ser "thumbnails" para thumbnail_object_path';
        END IF;
        IF auth.uid() IS NULL OR (storage.foldername(NEW.thumbnail_object_path))[1] <> auth.uid()::text THEN
          RAISE EXCEPTION 'thumbnail_object_path deve estar na pasta do usuário autenticado';
        END IF;
      END IF;
    END IF;

    -- Impedir mudança de post_id (não permitir associar mídia a outro post)
    IF NEW.post_id IS DISTINCT FROM OLD.post_id THEN
      RAISE EXCEPTION 'Não é permitido alterar post_id de mídia existente';
    END IF;
  END IF;

  -- Validar propriedade do post (mesmo para admin, para evitar acidentes)
  SELECT author_id INTO v_post_author FROM public.posts WHERE id = NEW.post_id;
  IF v_post_author IS NULL THEN
    RAISE EXCEPTION 'Post não encontrado';
  END IF.

  IF NOT v_is_admin AND v_post_author <> auth.uid() THEN
    RAISE EXCEPTION 'Usuário não é autor do post';
  END IF.

  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_post_media_fields_update
  BEFORE UPDATE ON public.post_media
  FOR EACH ROW EXECUTE FUNCTION public.protect_post_media_fields_update();`;

if (content.includes(oldFunction)) {
    content = content.replace(oldFunction, newFunction);
    console.log('Fixed ERRO 3: protect_post_media_fields_update');
} else {
    console.log('Old function not found, trying alternative...');
    // Try to find the function boundaries
    const startIdx = content.indexOf('-- ============================================================================\n-- 2.4. PROTEGER UPDATE em post_media');
    if (startIdx !== -1) {
        const endIdx = content.indexOf('\n-- ============================================================================\n-- 2.5.', startIdx);
        if (endIdx !== -1) {
            content = content.substring(0, startIdx) + newFunction + content.substring(endIdx);
            console.log('Fixed ERRO 3 using boundary replacement');
        } else {
            console.log('Could not find end boundary');
        }
    } else {
        console.log('Could not find start boundary');
    }
}

fs.writeFileSync('SUPABASE_CORRECAO_ONLINE.sql', content);
console.log('Done');