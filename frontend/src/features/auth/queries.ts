import { useMutation } from '@tanstack/react-query'
import type { LoginResponse, User } from '@/types/api'
import { login, register } from './api'

interface Callbacks<T> {
  onSuccess: (data: T) => void
  onError: (err: unknown) => void
}

/** `POST /auth/login`. */
export function useLogin({ onSuccess, onError }: Callbacks<LoginResponse>) {
  return useMutation({ mutationFn: login, onSuccess, onError })
}

/** `POST /auth/register`. */
export function useRegister({ onSuccess, onError }: Callbacks<User>) {
  return useMutation({ mutationFn: register, onSuccess, onError })
}
