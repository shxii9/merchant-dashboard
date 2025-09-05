const API_BASE_URL = 'http://localhost:5001/api'

class ApiClient {
  constructor() {
    this.baseURL = API_BASE_URL
  }

  getAuthHeaders() {
    const token = localStorage.getItem('token')
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    }
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    const config = {
      headers: this.getAuthHeaders(),
      ...options
    }

    try {
      const response = await fetch(url, config)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'حدث خطأ في الطلب')
      }

      return data
    } catch (error) {
      console.error('API Error:', error)
      throw error
    }
  }

  // Auth endpoints
  async login(credentials) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    })
  }

  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    })
  }

  async getCurrentUser() {
    return this.request('/auth/me')
  }

  // Products endpoints
  async getProducts() {
    return this.request('/products')
  }

  async getUserProducts(userId) {
    return this.request(`/users/${userId}/products`)
  }

  async createProduct(productData) {
    return this.request('/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    })
  }

  async updateProduct(productId, productData) {
    return this.request(`/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(productData)
    })
  }

  async deleteProduct(productId) {
    return this.request(`/products/${productId}`, {
      method: 'DELETE'
    })
  }

  // Auctions endpoints
  async getAuctions() {
    return this.request('/auctions')
  }

  async getUserAuctions(userId) {
    return this.request(`/users/${userId}/auctions`)
  }

  async getAuction(auctionId) {
    return this.request(`/auctions/${auctionId}`)
  }

  async startAuction(productId) {
    return this.request(`/auctions/${productId}/start`, {
      method: 'POST'
    })
  }

  async endAuction(auctionId) {
    return this.request(`/auctions/${auctionId}/end`, {
      method: 'POST'
    })
  }

  async placeBid(auctionId, bidData) {
    return this.request(`/auctions/${auctionId}/bid`, {
      method: 'POST',
      body: JSON.stringify(bidData)
    })
  }

  // Orders endpoints
  async getOrders() {
    return this.request('/orders')
  }

  async getUserOrders(userId) {
    return this.request(`/users/${userId}/orders`)
  }

  async createOrder(orderData) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    })
  }

  async updateOrder(orderId, orderData) {
    return this.request(`/orders/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify(orderData)
    })
  }

  async getAuctionManifest(auctionId) {
    return this.request(`/orders/manifest/${auctionId}`)
  }

  // Notifications endpoints
  async getNotifications() {
    return this.request('/notifications')
  }

  async getUserNotifications(userId) {
    return this.request(`/users/${userId}/notifications`)
  }

  async markNotificationRead(notificationId) {
    return this.request(`/notifications/${notificationId}/read`, {
      method: 'PUT'
    })
  }

  async markAllNotificationsRead(userId) {
    return this.request(`/users/${userId}/notifications/mark-all-read`, {
      method: 'PUT'
    })
  }

  async getUnreadNotificationsCount(userId) {
    return this.request(`/users/${userId}/notifications/unread/count`)
  }
}

export const api = new ApiClient()
export default api

