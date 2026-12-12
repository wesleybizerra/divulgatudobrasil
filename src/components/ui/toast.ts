// Simple toast utility for non-React contexts
// In React components, use the useToast() hook from Toaster.tsx instead

let toastCallback: ((options: { type: 'success' | 'error' | 'info' | 'warning'; title: string; message?: string; duration?: number }) => void) | null = null;

export function setToastCallback(cb: typeof toastCallback) {
  toastCallback = cb;
}

export function toast(options: { type: 'success' | 'error' | 'info' | 'warning'; title: string; message?: string; duration?: number }) {
  if (toastCallback) {
    toastCallback(options);
  } else {
    // Fallback to console
    console.log(`[${options.type.toUpperCase()}] ${options.title}: ${options.message || ''}`);
  }
}

export default toast;