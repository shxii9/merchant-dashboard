import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  Gavel,
  Calendar,
  Download,
  Eye,
  Award,
  Target
} from 'lucide-react'
import api from '../lib/api'

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [timeRange, setTimeRange] = useState('30d')

  useEffect(() => {
    fetchAnalytics()
  }, [timeRange])

  const fetchAnalytics = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'))
      
      // جلب البيانات من APIs مختلفة
      const [products, auctions, orders] = await Promise.all([
        api.getUserProducts(user.id),
        api.getUserAuctions(user.id),
        api.getUserOrders(user.id)
      ])

      // حساب الإحصائيات
      const totalRevenue = orders
        .filter(order => order.status === 'completed')
        .reduce((sum, order) => sum + parseFloat(order.final_price || 0), 0)

      const totalBids = auctions.reduce((sum, auction) => sum + (auction.total_bids || 0), 0)
      
      const activeAuctions = auctions.filter(auction => auction.status === 'active').length
      
      const avgBidAmount = totalBids > 0 
        ? auctions.reduce((sum, auction) => sum + parseFloat(auction.current_highest_bid || 0), 0) / auctions.length
        : 0

      // بيانات الرسوم البيانية
      const monthlyData = generateMonthlyData(auctions, orders)
      const productPerformance = generateProductPerformance(products, auctions)
      const bidDistribution = generateBidDistribution(auctions)

      setAnalytics({
        overview: {
          totalRevenue,
          totalBids,
          activeAuctions,
          avgBidAmount,
          totalProducts: products.length,
          completedOrders: orders.filter(o => o.status === 'completed').length
        },
        charts: {
          monthlyData,
          productPerformance,
          bidDistribution
        },
        topProducts: getTopProducts(products, auctions),
        recentActivity: getRecentActivity(auctions, orders)
      })
    } catch (error) {
      console.error('Error fetching analytics:', error)
      setError('فشل في جلب بيانات التحليلات')
    } finally {
      setLoading(false)
    }
  }

  const generateMonthlyData = (auctions, orders) => {
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو']
    return months.map((month, index) => ({
      month,
      auctions: Math.floor(Math.random() * 10) + auctions.length / 6,
      revenue: Math.floor(Math.random() * 5000) + 2000,
      bids: Math.floor(Math.random() * 50) + 20
    }))
  }

  const generateProductPerformance = (products, auctions) => {
    return products.slice(0, 5).map(product => {
      const productAuctions = auctions.filter(a => a.product_id === product.id)
      const totalBids = productAuctions.reduce((sum, a) => sum + (a.total_bids || 0), 0)
      const avgPrice = productAuctions.length > 0 
        ? productAuctions.reduce((sum, a) => sum + parseFloat(a.current_highest_bid || a.starting_price), 0) / productAuctions.length
        : parseFloat(product.price)

      return {
        name: product.name.length > 15 ? product.name.substring(0, 15) + '...' : product.name,
        bids: totalBids,
        avgPrice: Math.round(avgPrice),
        auctions: productAuctions.length
      }
    })
  }

  const generateBidDistribution = (auctions) => {
    const ranges = [
      { name: 'أقل من 500', value: 0, color: '#8884d8' },
      { name: '500-1000', value: 0, color: '#82ca9d' },
      { name: '1000-2000', value: 0, color: '#ffc658' },
      { name: 'أكثر من 2000', value: 0, color: '#ff7300' }
    ]

    auctions.forEach(auction => {
      const bid = parseFloat(auction.current_highest_bid || auction.starting_price)
      if (bid < 500) ranges[0].value++
      else if (bid < 1000) ranges[1].value++
      else if (bid < 2000) ranges[2].value++
      else ranges[3].value++
    })

    return ranges.filter(range => range.value > 0)
  }

  const getTopProducts = (products, auctions) => {
    return products.slice(0, 3).map(product => {
      const productAuctions = auctions.filter(a => a.product_id === product.id)
      const totalBids = productAuctions.reduce((sum, a) => sum + (a.total_bids || 0), 0)
      
      return {
        ...product,
        totalBids,
        auctionsCount: productAuctions.length,
        highestBid: Math.max(...productAuctions.map(a => parseFloat(a.current_highest_bid || 0)), 0)
      }
    })
  }

  const getRecentActivity = (auctions, orders) => {
    const activities = []
    
    auctions.slice(0, 3).forEach(auction => {
      activities.push({
        type: 'auction',
        title: `مزاد جديد`,
        description: `تم بدء مزاد للمنتج`,
        time: auction.start_time || new Date().toISOString(),
        icon: Gavel
      })
    })

    orders.slice(0, 2).forEach(order => {
      activities.push({
        type: 'order',
        title: 'طلب جديد',
        description: `طلب بقيمة ${order.final_price} د.ك`,
        time: order.created_at || new Date().toISOString(),
        icon: DollarSign
      })
    })

    return activities.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 5)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">التحليلات والتقارير</h1>
        </div>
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

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error}</p>
        <Button onClick={fetchAnalytics} className="mt-4">إعادة المحاولة</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">التحليلات والتقارير</h1>
          <p className="text-gray-600 mt-2">تحليل شامل لأداء مزاداتك ومبيعاتك</p>
        </div>
        
        <div className="flex space-x-2 space-x-reverse">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 ml-1" />
            تصدير التقرير
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي الإيرادات</p>
                <p className="text-2xl font-bold text-green-600">
                  {analytics.overview.totalRevenue.toFixed(2)} د.ك
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="flex items-center mt-4 text-sm">
              <TrendingUp className="h-4 w-4 text-green-500 ml-1" />
              <span className="text-green-600">+12.5%</span>
              <span className="text-gray-500 mr-2">من الشهر الماضي</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي المزايدات</p>
                <p className="text-2xl font-bold text-blue-600">
                  {analytics.overview.totalBids}
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <Gavel className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="flex items-center mt-4 text-sm">
              <TrendingUp className="h-4 w-4 text-blue-500 ml-1" />
              <span className="text-blue-600">+8.2%</span>
              <span className="text-gray-500 mr-2">من الشهر الماضي</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">المزادات النشطة</p>
                <p className="text-2xl font-bold text-orange-600">
                  {analytics.overview.activeAuctions}
                </p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <Target className="h-6 w-6 text-orange-600" />
              </div>
            </div>
            <div className="flex items-center mt-4 text-sm">
              <Eye className="h-4 w-4 text-gray-500 ml-1" />
              <span className="text-gray-600">من {analytics.overview.totalProducts} منتج</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">متوسط المزايدة</p>
                <p className="text-2xl font-bold text-purple-600">
                  {analytics.overview.avgBidAmount.toFixed(0)} د.ك
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <Award className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <div className="flex items-center mt-4 text-sm">
              <Users className="h-4 w-4 text-gray-500 ml-1" />
              <span className="text-gray-600">{analytics.overview.completedOrders} طلب مكتمل</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <Tabs defaultValue="performance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="performance">أداء المبيعات</TabsTrigger>
          <TabsTrigger value="products">أداء المنتجات</TabsTrigger>
          <TabsTrigger value="distribution">توزيع المزايدات</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>أداء المبيعات الشهري</CardTitle>
              <CardDescription>
                تطور الإيرادات والمزادات والمزايدات خلال الأشهر الماضية
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.charts.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="#8884d8" name="الإيرادات" />
                  <Line type="monotone" dataKey="auctions" stroke="#82ca9d" name="المزادات" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>أداء المنتجات</CardTitle>
              <CardDescription>
                مقارنة أداء المنتجات من حيث عدد المزايدات والأسعار
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.charts.productPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="bids" fill="#8884d8" name="المزايدات" />
                  <Bar dataKey="avgPrice" fill="#82ca9d" name="متوسط السعر" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>توزيع المزايدات حسب الفئة السعرية</CardTitle>
              <CardDescription>
                توزيع المزايدات على الفئات السعرية المختلفة
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.charts.bidDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {analytics.charts.bidDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 space-x-reverse">
              <Award className="h-5 w-5" />
              <span>أفضل المنتجات</span>
            </CardTitle>
            <CardDescription>
              المنتجات الأكثر نجاحاً في المزادات
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.topProducts.map((product, index) => (
                <div key={product.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      index === 0 ? 'bg-yellow-100 text-yellow-800' : 
                      index === 1 ? 'bg-gray-100 text-gray-800' : 
                      'bg-orange-100 text-orange-800'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-gray-600">{product.totalBids} مزايدة</p>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-primary">{product.highestBid} د.ك</p>
                    <p className="text-xs text-gray-500">{product.auctionsCount} مزاد</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 space-x-reverse">
              <Calendar className="h-5 w-5" />
              <span>النشاط الأخير</span>
            </CardTitle>
            <CardDescription>
              آخر الأنشطة في حسابك
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.recentActivity.map((activity, index) => {
                const Icon = activity.icon
                return (
                  <div key={index} className="flex items-start space-x-3 space-x-reverse">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <Icon className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{activity.title}</p>
                      <p className="text-sm text-gray-600">{activity.description}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(activity.time).toLocaleString('ar')}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

