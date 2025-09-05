import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ShoppingCart, Package, Truck, CheckCircle, XCircle, Phone, MapPin } from 'lucide-react'
import api from '../lib/api'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingOrder, setUpdatingOrder] = useState(null)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'))
      const data = await api.getUserOrders(user.id)
      setOrders(data)
    } catch (error) {
      console.error('Error fetching orders:', error)
      setError('فشل في جلب الطلبات')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingOrder(orderId)
    try {
      await api.updateOrder(orderId, { status: newStatus })
      await fetchOrders()
    } catch (error) {
      setError(error.message)
    } finally {
      setUpdatingOrder(null)
    }
  }

  const handlePaymentStatusUpdate = async (orderId, newPaymentStatus) => {
    setUpdatingOrder(orderId)
    try {
      await api.updateOrder(orderId, { payment_status: newPaymentStatus })
      await fetchOrders()
    } catch (error) {
      setError(error.message)
    } finally {
      setUpdatingOrder(null)
    }
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      'pending': { label: 'في الانتظار', variant: 'outline', icon: Clock },
      'confirmed': { label: 'مؤكد', variant: 'default', icon: CheckCircle },
      'shipped': { label: 'تم الشحن', variant: 'secondary', icon: Truck },
      'delivered': { label: 'تم التسليم', variant: 'default', icon: Package },
      'cancelled': { label: 'ملغي', variant: 'destructive', icon: XCircle }
    }
    
    const statusInfo = statusMap[status] || { label: status, variant: 'outline', icon: Package }
    const Icon = statusInfo.icon
    
    return (
      <Badge variant={statusInfo.variant} className="flex items-center space-x-1 space-x-reverse">
        <Icon className="h-3 w-3" />
        <span>{statusInfo.label}</span>
      </Badge>
    )
  }

  const getPaymentStatusBadge = (paymentStatus) => {
    const statusMap = {
      'pending': { label: 'في الانتظار', variant: 'outline' },
      'paid': { label: 'مدفوع', variant: 'default' },
      'refunded': { label: 'مسترد', variant: 'secondary' }
    }
    
    const statusInfo = statusMap[paymentStatus] || { label: paymentStatus, variant: 'outline' }
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
  }

  const statusOptions = [
    { value: 'pending', label: 'في الانتظار' },
    { value: 'confirmed', label: 'مؤكد' },
    { value: 'shipped', label: 'تم الشحن' },
    { value: 'delivered', label: 'تم التسليم' },
    { value: 'cancelled', label: 'ملغي' }
  ]

  const paymentStatusOptions = [
    { value: 'pending', label: 'في الانتظار' },
    { value: 'paid', label: 'مدفوع' },
    { value: 'refunded', label: 'مسترد' }
  ]

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">الطلبات</h1>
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
          <h1 className="text-3xl font-bold text-gray-900">الطلبات</h1>
          <p className="text-gray-600 mt-2">إدارة طلبات العملاء ومتابعة حالة التسليم</p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Orders List */}
      {orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">
                      طلب #{order.id.slice(0, 8)}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {new Date(order.created_at).toLocaleString('ar')}
                    </CardDescription>
                  </div>
                  <div className="flex space-x-2 space-x-reverse">
                    {getStatusBadge(order.status)}
                    {getPaymentStatusBadge(order.payment_status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Customer Info */}
                  <div>
                    <h4 className="font-medium mb-3 flex items-center space-x-2 space-x-reverse">
                      <Phone className="h-4 w-4" />
                      <span>معلومات العميل</span>
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-gray-600">الاسم: </span>
                        <span className="font-medium">{order.customer_name}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">الهاتف: </span>
                        <span className="font-medium">{order.customer_phone}</span>
                      </div>
                      {order.delivery_address && (
                        <div>
                          <span className="text-gray-600">العنوان: </span>
                          <span className="font-medium">{order.delivery_address}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Order Details */}
                  <div>
                    <h4 className="font-medium mb-3 flex items-center space-x-2 space-x-reverse">
                      <ShoppingCart className="h-4 w-4" />
                      <span>تفاصيل الطلب</span>
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-gray-600">السعر النهائي: </span>
                        <span className="font-bold text-primary text-lg">{order.final_price} د.ك</span>
                      </div>
                      <div>
                        <span className="text-gray-600">مزاد: </span>
                        <span className="font-medium">#{order.auction_id.slice(0, 8)}</span>
                      </div>
                      {order.notes && (
                        <div>
                          <span className="text-gray-600">ملاحظات: </span>
                          <span className="font-medium">{order.notes}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Status Management */}
                  <div>
                    <h4 className="font-medium mb-3 flex items-center space-x-2 space-x-reverse">
                      <Package className="h-4 w-4" />
                      <span>إدارة الحالة</span>
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm text-gray-600 block mb-1">حالة الطلب:</label>
                        <Select
                          value={order.status}
                          onValueChange={(value) => handleStatusUpdate(order.id, value)}
                          disabled={updatingOrder === order.id}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {statusOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm text-gray-600 block mb-1">حالة الدفع:</label>
                        <Select
                          value={order.payment_status}
                          onValueChange={(value) => handlePaymentStatusUpdate(order.id, value)}
                          disabled={updatingOrder === order.id}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {paymentStatusOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <ShoppingCart className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد طلبات</h3>
            <p className="text-gray-600 mb-6">
              ستظهر هنا الطلبات عند انتهاء المزادات وفوز المشترين
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

