import { api } from '@/lib/api'
import type { LoginResponse, User } from '@/types/api'
import type { LoginValues, RegisterValues } from './schemas'

/** `POST /auth/login` → 200 `LoginResponse`; 401 `INVALID_CREDENTIALS`. */
export async function login(values: LoginValues): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', values)
  return data
}

/** `POST /auth/register` → 201 `User`; 409 `EMAIL_ALREADY_EXISTS`, 400 `VALIDATION_ERROR`. */
export async function register({ fullName, email, password }: RegisterValues): Promise<User> {
  const { data } = await api.post<User>('/auth/register', { fullName, email, password })
  return data
}
