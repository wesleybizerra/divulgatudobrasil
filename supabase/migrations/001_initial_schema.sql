INSERT INTO site_settings (key, value, description, is_public) VALUES
  ('site_name', '"DivulgaTudo Brasil"', 'Nome do site', TRUE),
  ('site_slogan', '"Seu trabalho merece ser visto pelo mundo"', 'Slogan do site', TRUE),
  ('site_description', '"Plataforma gratuita para divulgar seus projetos, produtos, serviços e conteúdos"', 'Descrição do site', TRUE),
  ('max_upload_size_mb', '50', 'Tamanho máximo de upload em MB', TRUE),
  ('max_images_per_post', '10', 'Máximo de imagens por publicação', TRUE),
  ('max_videos_per_post', '1', 'Máximo de vídeos por publicação', TRUE),
  ('max_file_size_mb', '100', 'Tamanho máximo de arquivo em MB', TRUE),
  ('allowed_image_types', '["image/jpeg", "image/png", "image/webp", "image/gif"]', 'Tipos de imagem permitidos', TRUE),
  ('allowed_video_types', '["video/mp4", "video/webm"]', 'Tipos de vídeo permitidos', TRUE),
  ('posts_per_page', '20', 'Publicações por página no feed', TRUE),
  ('enable_registration', 'true', 'Permitir cadastro de novos usuários', TRUE),
  ('require_email_verification', 'false', 'Desativar verificação de e-mail para desenvolvimento', TRUE),
  ('moderation_enabled', 'true', 'Moderação ativada', TRUE),
  ('ads_enabled', 'false', 'Anúncios ativados', TRUE),
  ('maintenance_mode', 'false', 'Modo de manutenção', FALSE)
ON CONFLICT (key) DO NOTHING;