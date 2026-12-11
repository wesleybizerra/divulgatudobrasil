import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderHook } from '@testing-library/react-hooks';
import { useSupabase } from '../../contexts/SupabaseContext';
import { useToast } from '../hooks/useToast';
import { SupabaseContext } from '../../contexts/SupabaseContext';
import { useSupabase as mockedSupabase } from '../../contexts/SupabaseContext';
import { useToast as mockedToast } from '../hooks/useToast';

// Mock the SupabaseContext
jest.mock('../../contexts/SupabaseContext', () => ({
  useSupabase: jest.fn(),
  useToast: jest.fn(),
}));

describe('Supabase Context', () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();

    // Mock the context to return a user
    const mockUser = {
      id: 'test-user-123',
      email: 'test@example.com',
      role: 'authenticated',
    };

    (useSupabase as jest.Mock).mockReturnValue({
      supabase: {
        auth: {
          getUser: jest.fn().mockResolvedValue(mockUser),
          getSession: jest.fn().mockResolvedValue({ data: mockUser }),
          signInWithPassword: jest.fn(),
          signUp: jest.fn(),
          signOut: jest.fn(),
          resetPasswordForEmail: jest.fn(),
          updatePassword: jest.fn(),
          onAuthStateChange: jest.fn(),
        },
        from: {
          select: jest.fn(),
          eq: jest.fn(),
          single: jest.fn(),
          insert: jest.fn(),
          update: jest.fn(),
          delete: jest.fn(),
          order: jest.fn(),
          limit: jest.fn(),
        },
        storage: {
          from: jest.fn(),
          getPublicUrl: jest.fn(),
        },
      },
      user: mockUser,
      profile: mockUser,
      refreshProfile: jest.fn(),
    });

    // Mock toast
    (useToast as jest.Mock).mockReturnValue({
      toast: jest.fn(),
    });
  });

  it('should provide user and profile data', () => {
    const { result } = renderHook(() => useSupabase());

    expect(result.current.user).toBeDefined();
    expect(result.current.profile).toBeDefined();
    expect(result.current.profile.id).toBe('test-user-123');
    expect(result.current.profile.username).toBe('testuser');
  });

  it('should call getUser on mount', () => {
    const { result } = renderHook(() => useSupabase());

    expect(useSupabase).toHaveBeenCalledTimes(1);
    expect(result.current.supabase.auth.getUser).toHaveBeenCalledTimes(1);
  });

  it('should refresh profile when refreshProfile is called', () => {
    const { result } = renderHook(() => useSupabase());

    result.current.refreshProfile();
    expect(result.current.refreshProfile).toHaveBeenCalledTimes(1);
  });
});