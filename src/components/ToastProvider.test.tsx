import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider, useToast } from './ToastProvider';
import { Toaster } from './Toaster';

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