'use client'

import { toast as showToast, ToastType } from "@/components/ui/toaster";

export type UseToast = {
  toast: (message: string, type?: ToastType) => void;
};

export function useToast(): UseToast {
  return {
    toast: (message: string, type: ToastType = "info") => showToast(message, type),
  };
}
