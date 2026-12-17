import axios from 'axios'

export const api = axios.create({ baseURL: import.meta.env.VITE_BASE_URL })

export interface Creation {
  id: number | string
  prompt: string
  content: string
  type: string
  created_at: string
}

type Failure = { success: false; message: string }
export type Generation = { success: true; content: string } | Failure
export type CreationList = { success: true; message: Creation[] } | Failure
