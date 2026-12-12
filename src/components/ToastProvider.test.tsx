import { describe,it,expect } from 'vitest';
import { render,screen } from '@testing-library/react';
import { ToastProvider,useToast } from './ui/Toaster';
import { Toaster } from './ui/Toaster';

describe('ToastProvider', () => {
  it('renders Toaster component', () => {
    const TestComponent = () => (
      <ToastProvider>
        <Toaster />
      </ToastProvider>
    );

    render(<TestComponent />);
    expect(screen.getByTestId('toaster')).toBeInTheDocument();
  });

  it('provides toast context', () => {
    const TestComponent = () => {
      const { toast } = useToast();
      return (
        <button onClick={() => toast({ type: 'success', title: 'Test' })}>
          Show Toast
        </button>
      );
    };

    render(
      <ToastProvider>
        <TestComponent />
        <Toaster />
      </ToastProvider>
    );

    expect(screen.getByRole('button', { name: /show toast/i })).toBeInTheDocument();
  });
});