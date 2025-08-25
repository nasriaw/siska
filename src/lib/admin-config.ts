// Admin configuration
export interface AdminConfig {
  username: string
  password: string
  email: string
  name: string
}

// Default admin configuration
export const defaultAdminConfig: AdminConfig = {
  username: "admin",
  password: "admin",
  email: "admin@example.com",
  name: "Administrator"
}

// Function to get admin config from localStorage or use default
export function getAdminConfig(): AdminConfig {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('adminConfig')
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (error) {
      console.error('Error reading admin config from localStorage:', error)
    }
  }
  return defaultAdminConfig
}

// Function to save admin config to localStorage
export function saveAdminConfig(config: AdminConfig): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('adminConfig', JSON.stringify(config))
    } catch (error) {
      console.error('Error saving admin config to localStorage:', error)
    }
  }
}

// Function to validate admin credentials
export function validateAdminCredentials(username: string, password: string): boolean {
  const config = getAdminConfig()
  return username === config.username && password === config.password
}