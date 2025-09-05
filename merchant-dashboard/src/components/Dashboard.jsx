import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Package, Gavel, ShoppingCart, TrendingUp, Clock, CheckCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import api from '../lib/api'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeAuctions: 0,
    totalOrders: 0,
    totalRevenue: 0
  })
  const [recentAuctions, setRecentAuctions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'))
      
      // جلب البيانات من APIs مختلفة
      const [products, auctions, orders] = await Promise.all([
        api.getUserProducts(user.id),
        api.getUserAuctions(user.id),
        api.getUserOrders(user.id)
      ])

      // حساب الإحصائيات
      const activeAuctions = auctions.filter(auction => auction.status === 'active')
      const totalRevenue = orders.reduce((sum, order) => sum + order.final_price, 0)

      setStats({
        totalProducts: products.length,
        activeAuctions: activeAuctions.length,
        totalOrders: orders.length,
        totalRevenue
      })

      // أحدث المزادات
      setRecentAuctions(auctions.slice(0, 5))
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const statsCards = [
    {
      title: 'إجمالي المنتجات',
      value: stats.totalProducts,
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'المزادات النشطة',
      value: stats.activeAuctions,
      icon: Gavel,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'إجمالي الطلبات',
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: 'إجمالي الإيرادات',
      value: `${stats.totalRevenue.toFixed(2)} د.ك`,
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ]

  const getStatusBadge = (status) => {
    const statusMap = {
      'active': { label: 'نشط', variant: 'default' },
      'ended': { label: 'منتهي', variant: 'secondary' },
      'pending': { label: 'في الانتظار', variant: 'outline' },
      'cancelled': { label: 'ملغي', variant: 'destructive' }
    }
    
    const statusInfo = statusMap[status] || { label: status, variant: 'outline' }
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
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
      <div>
        <h1 className="text-3xl font-bold text-gray-900">لوحة المعلومات</h1>
        <p className="text-gray-600 mt-2">نظرة عامة على أداء متجرك ومزاداتك</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  </div>
                  <div className={`${stat.bgColor} p-3 rounded-full`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent Auctions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 space-x-reverse">
              <Clock className="h-5 w-5" />
              <span>أحدث المزادات</span>
            </CardTitle>
            <CardDescription>
              آخر المزادات التي تم إنشاؤها
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentAuctions.length > 0 ? (
              <div className="space-y-4">
                {recentAuctions.map((auction) => (
                  <div key={auction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">مزاد #{auction.id.slice(0, 8)}</p>
                      <p className="text-sm text-gray-600">
                        السعر الحالي: {auction.current_highest_bid || auction.starting_price} د.ك
                      </p>
                      <p className="text-xs text-gray-500">
                        عدد المزايدات: {auction.total_bids}
                      </p>
                    </div>
                    <div className="text-left">
                      {getStatusBadge(auction.status)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Gavel className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>لا توجد مزادات حتى الآن</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 space-x-reverse">
              <CheckCircle className="h-5 w-5" />
              <span>الإجراءات السريعة</span>
            </CardTitle>
            <CardDescription>
              إجراءات مفيدة للبدء السريع
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-4 border border-dashed border-gray-300 rounded-lg text-center">
                <Package className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-600 mb-2">أضف منتجك الأول</p>
                <a href="/products" className="text-primary hover:underline text-sm">
                  إضافة منتج جديد
                </a>
              </div>
              
              <div className="p-4 border border-dashed border-gray-300 rounded-lg text-center">
                <Gavel className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-600 mb-2">ابدأ مزادك الأول</p>
                <a href="/auctions" className="text-primary hover:underline text-sm">
                  إدارة المزادات
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

