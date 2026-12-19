import { toast } from 'burnt';

export const Toast = {
  success: (message: string) =>
    toast({ title: message, duration: 2.5, preset: 'done' }),
  error: (message: string) =>
    toast({ title: message, duration: 3, preset: 'error' }),
  info: (message: string) =>
    toast({ title: message, duration: 2.5, preset: 'none' }),
};

export default Toast;
