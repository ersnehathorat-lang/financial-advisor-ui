import axios from 'axios'

const BASE_URL = 'https://localhost:7001/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' }
})

export const calculateProjection = async (input) => {
  const response = await api.post('/projection/calculate', input)
  return response.data
}

export const getSuggestedSIPs = async (monthlySurplus = 10000) => {
  const response = await api.get(`/projection/suggested-sips?monthlySurplus=${monthlySurplus}`)
  return response.data
}

export const getSampleInput = async () => {
  const response = await api.get('/projection/sample')
  return response.data
}

export const checkHealth = async () => {
  const response = await api.get('/projection/health')
  return response.data
}
