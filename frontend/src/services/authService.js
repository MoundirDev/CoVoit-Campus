import { post } from './api'

export const login = (credentials) => post('/auth/login', credentials)
export const register = (user) => post('/auth/signup', user)
export const forgotPassword = (email) => post('/auth/reset-password', { email })

export const setNewPassword = (token, password) =>
  post('/auth/set-new-password', { token, password })

export function saveAccessToken(token, remember = true) {
  clearAccessToken()
  const storage = remember ? localStorage : sessionStorage
  storage.setItem('access_token', token)
}

export function getAccessToken() {
  return localStorage.getItem('access_token') || sessionStorage.getItem('access_token')
}

export function clearAccessToken() {
  localStorage.removeItem('access_token')
  sessionStorage.removeItem('access_token')
}

export function logout() {
  const token = getAccessToken()
  if (!token) throw new Error('You are not signed in.')
  return post('/auth/logout', undefined, token)
}
