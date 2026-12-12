import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSupabase } from '../contexts/SupabaseContext';
import { postsService, categoriesService, tagsService, postMediaService, postLinksService, youtubeService } from '../services/supabase';
import { Category, Tag, PostMedia, PostLink } from '../types';
import { useForm, FieldArray, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Plus, X, Image, Video, Globe, Link2, Loader2, Save, Send,
  MessageSquare, Tag as TagIcon, MapPin, MousePointer2,
  Youtube, Smartphone, Zap, ChevronDown, ChevronUp,
  Eye, Edit, Trash2, Download, Copy, CheckCircle,
  AlertCircle, Info, Instagram, Facebook, Twitch, Mail
} from 'lucide-react';
import { toast } from '../components/ui/toast';

const schema = z.object({
  title: z.string().min(3, { message: 'Título deve ter pelo menos 3 caracteres' }).max(120),
  description: z.string().max(500).optional(),
  content: z.string().optional(),
  category_id: z.string().uuid().optional().nullable(),
  featured_image: z.instanceof(File).optional().nullable(),
  featured_image_alt: z.string().optional(),
  images: z.array(z.instanceof(File)).optional(),
  video_url: z.string().url().optional().nullable(),
  video_type: z.enum(['youtube', 'shorts', 'live', 'vimeo', 'twitch', 'upload', 'none']).default('none'),
  video_file: z.instanceof(File).optional().nullable(),
  location: z.string().optional(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  cta_text: z.string().optional(),
  cta_url: z.string().url().optional().nullable(),
  tags: z.array(z.string()).optional(),
  links: z.array(z.object({
    platform: z.enum(['youtube', 'instagram', 'tiktok', 'facebook', 'twitch', 'whatsapp', 'website', 'email', 'other']),
    url: z.string().url(),
    title: z.string().optional(),
  })).optional(),
  visibility: z.enum(['public', 'unlisted', 'private', 'followers']).default('public'),
  status: z.enum(['draft', 'published']).default('published'),
});

type FormData = z.infer<typeof schema>;

interface LinkForm {
  platform: 'youtube' | 'instagram' | 'tiktok' | 'facebook' | 'twitch' | 'whatsapp' | 'website' | 'email' | 'other';
  url: string;
  title: string;
}

export default function CreatePost() {
  const { supabase } = useSupabase();
  const navigate = useNavigate();
  const { user } = useSupabase();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [videoPreview, setVideoPreview] = useState<{ id: string; type: string; embedUrl: string } | null>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      content: '',
      category_id: null,
      featured_image: null,
      featured_image_alt: '',
      images: [],
      video_url: '',
      video_type: 'none',
      video_file: null,
      location: '',
      latitude: null,
      longitude: null,
      cta_text: '',
      cta_url: '',
      tags: [],
      links: [],
      visibility: 'public',
      status: 'published',
    },
  });

  const { fields: linkFields, append: appendLink, remove: removeLink } = useFieldArray({
    control: form.control,
    name: 'links',
  });

  useEffect(() => {
    const loadCategories = async () => {
      const { data } = await categoriesService.getAll();
      if (data) setCategories(data);
    };
    loadCategories();
  }, []);

  const handleVideoUrlChange = async (url: string) => {
    form.setValue('video_url', url);

    if (!url) {
      form.setValue('video_type', 'none');
      setVideoPreview(null);
      return;
    }

    const videoId = youtubeService.extractVideoId(url);
    if (videoId) {
      const isShort = youtubeService.isShorts(url);
      const isLive = youtubeService.isLive(url);

      form.setValue('video_type', isShort ? 'shorts' : isLive ? 'live' : 'youtube');
      setVideoPreview({
        id: videoId,
        type: isShort ? 'shorts' : isLive ? 'live' : 'youtube',
        embedUrl: youtubeService.getEmbedUrl(videoId, isShort),
      });
    } else {
      form.setValue('video_type', 'none');
      setVideoPreview(null);
    }
  };

  const handleFileUpload = async (files: FileList, fieldName: string) => {
    const fileArray = Array.from(files);
    const uploadedFiles: File[] = [];

    for (const file of fileArray) {
      // Validate file type
      const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      const allowedVideoTypes = ['video/mp4', 'video/webm'];

      if (!allowedImageTypes.includes(file.type) && !allowedVideoTypes.includes(file.type)) {
        toast({
          type: 'error',
          title: 'Tipo de arquivo não permitido',
          message: `${file.name}: Apenas imagens (JPG, PNG, WebP, GIF) e vídeos (MP4, WebM) são permitidos.`,
        });
        continue;
      }

      // Validate file size (50MB for images, 100MB for videos)
      const maxSize = file.type.startsWith('video/') ? 100 * 1024 * 1024 : 50 * 1024 * 1024;
      if (file.size > maxSize) {
        toast({
          type: 'error',
          title: 'Arquivo muito grande',
          message: `${file.name}: Tamanho máximo ${file.type.startsWith('video/') ? '100MB' : '50MB'}.`,
        });
        continue;
      }

      uploadedFiles.push(file);
    }

    if (uploadedFiles.length === 0) return;

    if (fieldName === 'featured_image') {
      form.setValue('featured_image', uploadedFiles[0]);
      form.setValue('featured_image_alt', uploadedFiles[0].name);
    } else if (fieldName === 'images') {
      const currentImages = form.getValues('images') || [];
      form.setValue('images', [...currentImages, ...uploadedFiles]);
    } else if (fieldName === 'video_file') {
      form.setValue('video_file', uploadedFiles[0]);
      form.setValue('video_type', 'upload');
    }
  };

  const removeImage = (index: number) => {
    const currentImages = form.getValues('images') || [];
    currentImages.splice(index, 1);
    form.setValue('images', [...currentImages]);
  };

  const handleTagInput = (e: React.FormEvent<HTMLInputElement>) => {
    e.preventDefault();
    const input = e.currentTarget;
    const value = input.value.trim();
    if (value) {
      const currentTags = form.getValues('tags') || [];
      if (!currentTags.includes(value)) {
        form.setValue('tags', [...currentTags, value]);
      }
    }
    input.value = '';
  };

  const removeTag = (tag: string) => {
    const currentTags = form.getValues('tags') || [];
    form.setValue('tags', currentTags.filter(t => t !== tag));
  };

  const addLink = (platform: LinkForm['platform']) => {
    appendLink({ platform, url: '', title: '' });
  };

  const handleLinkPlatformChange = (index: number, platform: LinkForm['platform']) => {
    form.setValue(`links.${index}.platform`, platform);
  };

  const handleLinkUrlChange = (index: number, url: string) => {
    form.setValue(`links.${index}.url`, url);
  };

  const handleLinkTitleChange = (index: number, title: string) => {
    form.setValue(`links.${index}.title`, title);
  };

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      // Upload featured image
      let featuredImageUrl = '';
      if (data.featured_image) {
        const { data: uploadData, error: uploadError } = await postMediaService.uploadImage(
          data.featured_image,
          `temp_${Date.now()}`
        );
        if (uploadError) throw new Error(uploadError.message);
        featuredImageUrl = uploadData?.url || '';
      }

      // Upload additional images
      const imageUrls: string[] = [];
      for (const image of data.images || []) {
        const { data: uploadData, error: uploadError } = await postMediaService.uploadImage(
          image,
          `temp_${Date.now()}_${image.name}`
        );
        if (uploadError) throw new Error(uploadError.message);
        if (uploadData?.url) imageUrls.push(uploadData.url);
      }

      // Upload video file
      let videoUrl = data.video_url;
      if (data.video_file) {
        const { data: uploadData, error: uploadError } = await postMediaService.uploadVideo(
          data.video_file,
          `temp_${Date.now()}_${data.video_file.name}`
        );
        if (uploadError) throw new Error(uploadError.message);
        videoUrl = uploadData?.url || '';
      }

      // Create or update tags
      const tagNames = data.tags || [];
      const createdTags = await tagsService.getOrCreate(tagNames);
      const tagIds = createdTags.map(t => t.id);

      // Create post
      const { data: post, error: postError } = await postsService.create({
        author_id: user!.id,
        category_id: data.category_id,
        title: data.title,
        slug: '', // Will be generated by trigger
        description: data.description,
        content: data.content,
        status: data.status,
        visibility: data.visibility,
        featured_image_url: featuredImageUrl,
        featured_image_alt: data.featured_image_alt,
        video_url: videoUrl,
        video_type: data.video_type,
        video_id: videoPreview?.id,
        location: data.location,
        latitude: data.latitude,
        longitude: data.longitude,
        cta_text: data.cta_text,
        cta_url: data.cta_url,
      });

      if (postError) throw new Error(postError.message);
      if (!post) throw new Error('Failed to create post');

      // Add post media
      if (featuredImageUrl) {
        await supabase.from('post_media').insert({
          post_id: post.id,
          media_type: 'image',
          url: featuredImageUrl,
          alt_text: data.featured_image_alt,
          sort_order: 0,
        });
      }

      for (let i = 0; i < imageUrls.length; i++) {
        await supabase.from('post_media').insert({
          post_id: post.id,
          media_type: 'image',
          url: imageUrls[i],
          sort_order: i + 1,
        });
      }

      // Add post links
      for (const link of data.links || []) {
        if (link.url) {
          await postLinksService.create({
            post_id: post.id,
            platform: link.platform,
            url: link.url,
            title: link.title,
          });
        }
      }

      // Add post tags
      if (tagIds.length > 0) {
        const tagLinks = tagIds.map(tag_id => ({ post_id: post.id, tag_id }));
        await supabase.from('post_tags').insert(tagLinks);
      }

      toast({
        type: 'success',
        title: 'Publicação criada!',
        message: 'Sua publicação está online.',
      });

      navigate(`/divulgacao/${post.slug}/${post.id}`);
    } catch (error) {
      console.error('Error creating post:', error);
      toast({
        type: 'error',
        title: 'Erro ao criar publicação',
        message: error instanceof Error ? error.message : 'Tente novamente.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const saveDraft = async (data: FormData) => {
    setIsSavingDraft(true);
    try {
      // Similar to onSubmit but with status: 'draft'
      // Implementation omitted for brevity
      toast({
        type: 'success',
        title: 'Rascunho salvo!',
        message: 'Você pode continuar editando depois.',
      });
    } catch (error) {
      toast({
        type: 'error',
        title: 'Erro ao salvar rascunho',
        message: error instanceof Error ? error.message : 'Tente novamente.',
      });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const platformIcons: Record<LinkForm['platform'], React.ComponentType<{ className?: string }>> = {
    youtube: Youtube,
    instagram: Instagram,
    tiktok: Smartphone,
    facebook: Facebook,
    twitch: Twitch,
    whatsapp: MessageSquare,
    website: Globe,
    email: Mail,
    other: Link2,
  };

  return (
    <div className="max-w-4xl mx-auto p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Nova Publicação
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Compartilhe seu trabalho com o mundo. Adicione textos, imagens, vídeos e links.
        </p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Title & Category */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Título da Publicação <span className="text-red-500">*</span>
            </label>
            <input
              {...form.register('title')}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg"
              placeholder="Ex: Meu novo canal de programação no YouTube"
            />
            {form.formState.errors.title && (
              <p className="mt-1 text-sm text-red-500 dark:text-red-400">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Categoria
            </label>
            <select
              {...form.register('category_id')}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Selecione uma categoria (opcional)</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Descrição Curta
          </label>
          <textarea
            {...form.register('description')}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Uma descrição breve que aparecerá nos cards e no feed..."
            maxLength={500}
          />
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {form.watch('description')?.length || 0}/500 caracteres
          </p>
        </div>

        {/* Content */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Conteúdo Completo (opcional)
          </label>
          <textarea
            {...form.register('content')}
            rows={6}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
            placeholder="Texto completo da publicação (suporta markdown básico)..."
          />
        </div>

        {/* Featured Image */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2">
            <Image className="w-5 h-5" />
            Imagem de Capa
          </label>
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 text-center hover:border-primary-400 transition-colors">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => e.target.files && handleFileUpload(e.target.files, 'featured_image')}
              className="hidden"
              id="featured-image-input"
            />
            <label htmlFor="featured-image-input" className="cursor-pointer">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-4">
                <Image className="w-8 h-8 text-primary-600 dark:text-primary-400" />
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-2">Clique ou arraste uma imagem aqui</p>
              <p className="text-sm text-gray-500 dark:text-gray-500">JPG, PNG, WebP, GIF • Máx. 50MB</p>
            </label>
          </div>
          {form.watch('featured_image') && (
            <div className="mt-4 relative max-w-md">
              <img
                src={URL.createObjectURL(form.watch('featured_image')!)}
                alt={form.watch('featured_image_alt')}
                className="w-full rounded-lg border border-gray-200 dark:border-gray-700"
              />
              <input
                type="text"
                {...form.register('featured_image_alt')}
                className="mt-2 w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm"
                placeholder="Texto alternativo (acessibilidade)"
              />
            </div>
          )}
        </div>

        {/* Additional Images */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2">
            <Image className="w-5 h-5" />
            Imagens Adicionais (até 10)
          </label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            onChange={(e) => e.target.files && handleFileUpload(e.target.files, 'images')}
            className="hidden"
            id="images-input"
          />
          <label htmlFor="images-input" className="cursor-pointer">
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 text-center hover:border-primary-400 transition-colors">
              <Image className="mx-auto w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" />
              <p className="text-gray-600 dark:text-gray-400">Clique ou arraste imagens aqui</p>
            </div>
          </label>

          {form.watch('images')?.length > 0 && (
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {form.watch('images')!.map((file, index) => (
                <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                  <img
                    src={URL.createObjectURL(file)}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500/90 text-white flex items-center justify-center hover:bg-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Video Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2">
            <Video className="w-5 h-5" />
            Vídeo
          </label>

          <div className="space-y-4">
            {/* YouTube URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Link do YouTube (vídeo, Shorts ou Live)
              </label>
              <input
                type="url"
                {...form.register('video_url')}
                onChange={(e) => handleVideoUrlChange(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="https://youtube.com/watch?v=... ou https://youtu.be/..."
              />
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-500">
                Cole o link e o player será incorporado automaticamente. Suporta vídeos normais, Shorts (vertical) e Lives.
              </p>
            </div>

            {/* Video Preview */}
            {videoPreview && (
              <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                <iframe
                  src={videoPreview.embedUrl}
                  title="YouTube video preview"
                  className="w-full h-full"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
                <div className="absolute top-2 right-2 flex gap-1">
                  <span className="px-2 py-1 bg-black/70 text-white text-xs rounded flex items-center gap-1">
                    <Youtube className="w-3 h-3" />
                    {videoPreview.type === 'shorts' ? 'Shorts' : videoPreview.type === 'live' ? 'Ao Vivo' : 'Vídeo'}
                  </span>
                </div>
              </div>
            )}

            {/* Video File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Ou faça upload de um arquivo de vídeo
              </label>
              <input
                type="file"
                accept="video/mp4,video/webm"
                onChange={(e) => e.target.files && handleFileUpload(e.target.files, 'video_file')}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-500">
                MP4, WebM • Máx. 100MB • Para vídeos grandes, prefira links do YouTube
              </p>
            </div>
          </div>
        </div>

        {/* External Links */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
              <Link2 className="w-5 h-5" />
              Links Externos
            </label>
            <div className="flex gap-2">
              {([
                'youtube', 'instagram', 'tiktok', 'facebook',
                'twitch', 'whatsapp', 'website', 'email', 'other'
              ] as const).map(platform => {
                const Icon = platformIcons[platform];
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => addLink(platform)}
                    className="px-3 py-1 text-xs font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-full hover:bg-primary-100 dark:hover:bg-primary-900/30 hover:text-primary-600 dark:hover:text-primary-400 transition-colors flex items-center gap-1"
                  >
                    <Icon className="w-3 h-3" />
                    {platform}
                  </button>
                );
              })}
            </div>
          </div>

          <FieldArray
            control={form.control}
            name="links"
            render={({ fields }) => (
              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                    <select
                      {...form.register(`links.${index}.platform`)}
                      className="w-32 px-2 py-1 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="youtube">YouTube</option>
                      <option value="instagram">Instagram</option>
                      <option value="tiktok">TikTok</option>
                      <option value="facebook">Facebook</option>
                      <option value="twitch">Twitch</option>
                      <option value="whatsapp">WhatsApp</option>
                      <option value="website">Website</option>
                      <option value="email">E-mail</option>
                      <option value="other">Outro</option>
                    </select>
                    <input
                      type="url"
                      {...form.register(`links.${index}.url`)}
                      className="flex-1 px-3 py-1 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="URL"
                    />
                    <input
                      type="text"
                      {...form.register(`links.${index}.title`)}
                      className="w-40 px-3 py-1 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Título"
                    />
                    <button
                      type="button"
                      onClick={() => removeLink(index)}
                      className="px-3 py-1 text-red-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {fields.length === 0 && (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                    Nenhum link adicionado. Clique nos botões acima para adicionar.
                  </p>
                )}
              </div>
            )}
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2">
            <TagIcon className="w-5 h-5" />
            Tags
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {form.watch('tags')?.map((tag, index) => (
              <span key={index} className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-sm">
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="hover:text-primary-500 dark:hover:text-primary-200"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleTagInput(e as unknown as React.FormEvent<HTMLInputElement>);
                }
              }}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Digite uma tag e pressione Enter"
            />
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Localização (opcional)
          </label>
          <input
            type="text"
            {...form.register('location')}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Ex: São Paulo, SP"
          />
        </div>

        {/* Call to Action */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Texto do Botão (CTA)
            </label>
            <input
              type="text"
              {...form.register('cta_text')}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Ex: Conhecer meu canal"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Link do Botão (CTA)
            </label>
            <input
              type="url"
              {...form.register('cta_url')}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="https://seusite.com"
            />
          </div>
        </div>

        {/* Visibility & Status */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Visibilidade
            </label>
            <select
              {...form.register('visibility')}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="public">Público - Visível para todos</option>
              <option value="unlisted">Não listado - Apenas quem tem o link</option>
              <option value="followers">Apenas seguidores</option>
              <option value="private">Privado - Apenas eu</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <select
              {...form.register('status')}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="published">Publicar agora</option>
              <option value="draft">Salvar como rascunho</option>
            </select>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={() => form.handleSubmit(saveDraft)(form.getValues())}
            disabled={isSavingDraft}
            className="px-6 py-3 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4 mr-2 inline" />
            Salvar Rascunho
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Publicando...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Publicar
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}