import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Bell, Check, CheckCheck, Gavel, ShoppingCart, AlertCircle } from 'lucide-react'
import api from '../lib/api'

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [markingRead, setMarkingRead] = useState(null)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'))
      const data = await api.getUserNotifications(user.id)
      setNotifications(data)
    } catch (error) {
      console.error('Error fetching notifications:', error)
      setError('فشل في جلب الإشعارات')
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsRead = async (notificationId) => {
    setMarkingRead(notificationId)
    try {
      await api.markNotificationRead(notificationId)
      await fetchNotifications()
    } catch (error) {
      setError(error.message)
    } finally {
      setMarkingRead(null)
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'))
      await api.markAllNotificationsRead(user.id)
      await fetchNotifications()
    } catch (error) {
      setError(error.message)
    }
  }

  const getNotificationIcon = (type) => {
    const iconMap = {
      'new_bid': Gavel,
      'auction_ended': CheckCheck,
      'order_confirmed': ShoppingCart,
      'default': Bell
    }
    
    return iconMap[type] || iconMap.default
  }

  const getNotificationColor = (type) => {
    const colorMap = {
      'new_bid': 'text-blue-600 bg-blue-100',
      'auction_ended': 'text-green-600 bg-green-100',
      'order_confirmed': 'text-purple-600 bg-purple-100',
      'default': 'text-gray-600 bg-gray-100'
    }
    
    return colorMap[type] || colorMap.default
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">الإشعارات</h1>
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3 space-x-reverse">
            <Bell className="h-8 w-8" />
            <span>الإشعارات</span>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="text-sm">
                {unreadCount} جديد
              </Badge>
            )}
          </h1>
          <p className="text-gray-600 mt-2">تابع آخر التحديثات على مزاداتك وطلباتك</p>
        </div>
        
        {unreadCount > 0 && (
          <Button onClick={handleMarkAllAsRead} variant="outline">
            <CheckCheck className="h-4 w-4 ml-2" />
            تحديد الكل كمقروء
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Notifications List */}
      {notifications.length > 0 ? (
        <div className="space-y-4">
          {notifications.map((notification) => {
            const Icon = getNotificationIcon(notification.type)
            const colorClass = getNotificationColor(notification.type)
            
            return (
              <Card 
                key={notification.id} 
                className={`hover:shadow-lg transition-shadow ${
                  !notification.is_read ? 'border-l-4 border-l-primary bg-blue-50/30' : ''
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4 space-x-reverse">
                    {/* Icon */}
                    <div className={`p-2 rounded-full ${colorClass}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-medium text-gray-900">
                          {notification.title}
                        </h3>
                        <div className="flex items-center space-x-2 space-x-reverse">
                          {!notification.is_read && (
                            <Badge variant="default" className="text-xs">جديد</Badge>
                          )}
                          <span className="text-xs text-gray-500">
                            {new Date(notification.created_at).toLocaleString('ar')}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-gray-700 mb-4 leading-relaxed">
                        {notification.message}
                      </p>
                      
                      <div className="flex justify-between items-center">
                        <div className="flex space-x-2 space-x-reverse text-xs text-gray-500">
                          {notification.related_auction_id && (
                            <span>مزاد: #{notification.related_auction_id.slice(0, 8)}</span>
                          )}
                          {notification.related_order_id && (
                            <span>طلب: #{notification.related_order_id.slice(0, 8)}</span>
                          )}
                        </div>
                        
                        {!notification.is_read && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMarkAsRead(notification.id)}
                            disabled={markingRead === notification.id}
                            className="text-primary hover:text-primary-dark"
                          >
                            {markingRead === notification.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                            ) : (
                              <>
                                <Check className="h-4 w-4 ml-1" />
                                تحديد كمقروء
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <Bell className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد إشعارات</h3>
            <p className="text-gray-600 mb-6">
              ستظهر هنا الإشعارات عند حدوث أنشطة جديدة على مزاداتك
            </p>
            <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800">
              <div className="flex items-center justify-center space-x-2 space-x-reverse mb-2">
                <AlertCircle className="h-4 w-4" />
                <span className="font-medium">أنواع الإشعارات:</span>
              </div>
              <ul className="space-y-1 text-right">
                <li>• مزايدات جديدة على منتجاتك</li>
                <li>• انتهاء المزادات</li>
                <li>• تأكيد الطلبات من العملاء</li>
                <li>• تحديثات حالة الطلبات</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

