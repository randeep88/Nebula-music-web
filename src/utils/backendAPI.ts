import axios from "axios"
import { useAuthStore } from "@/src/store/useAuthStore"

export const backendAPI = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

backendAPI.interceptors.request.use((config) => {
  const token =
    useAuthStore.getState().token ??
    (typeof window !== "undefined" ? localStorage.getItem("token") : null)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  } else {
    delete config.headers.Authorization
  }

  return config
})
