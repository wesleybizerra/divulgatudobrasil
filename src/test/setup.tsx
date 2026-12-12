import { afterEach } from 'vitest';
import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock Supabase
vi.mock('../services/supabase', () => ({
  supabase: {
    auth: {
      getUser: vi.fn(),
      getSession: vi.fn(),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      updatePassword: vi.fn(),
      onAuthStateChange: vi.fn(),
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn(),
      insert: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
    })),
    storage: {
      from: vi.fn(() => ({
        upload: vi.fn(),
        getPublicUrl: vi.fn(),
      })),
    },
  },
}));

// Mock React Router
vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock Lucide Icons
vi.mock('lucide-react', () => {
  const icons = {
    ArrowLeft: () => <svg data-testid="arrow-left" />,
    ArrowRight: () => <svg data-testid="arrow-right" />,
    CheckCircle: () => <svg data-testid="check-circle" />,
    AlertCircle: () => <svg data-testid="alert-circle" />,
    Loader2: () => <svg data-testid="loader" />,
    Mail: () => <svg data-testid="mail" />,
    User: () => <svg data-testid="user" />,
    Globe: () => <svg data-testid="globe" />,
    Search: () => <svg data-testid="search" />,
    Home: () => <svg data-testid="home" />,
    Camera: () => <svg data-testid="camera" />,
    Save: () => <svg data-testid="save" />,
    X: () => <svg data-testid="x" />,
    Trash2: () => <svg data-testid="trash" />,
    MapPin: () => <svg data-testid="map-pin" />,
    Link: () => <svg data-testid="link" />,
    Shield: () => <svg data-testid="shield" />,
    Eye: () => <svg data-testid="eye" />,
  };
  return { ...icons };
});

// Mock Supabase Context
vi.mock('../contexts/SupabaseContext', () => ({
  useSupabase: () => ({
    supabase: {},
    user: { id: 'test-user', email: 'test@test.com' },
    profile: {
      id: 'test-user',
      full_name: 'Test User',
      username: 'testuser',
      bio: 'Test bio',
      location: 'Test location',
      website: 'https://test.com',
      twitter: '@test',
      instagram: '@test',
      linkedin: '@test',
      github: '@test',
    },
    refreshProfile: vi.fn(),
  }),
}));

// Mock useToast
vi.mock('../hooks/useToast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}));

// Cleanup after each test
afterEach(() => {
  vi.clearAllMocks();
});