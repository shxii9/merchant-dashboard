import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Play, Square, Eye, Gavel, Clock, Users, TrendingUp, QrCode } from 'lucide-react'
import api from '../lib/api'
import QRCodeModal from './QRCodeModal'

export default function Auctions() {
  const [auctions, setAuctions] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedAuction, setSelectedAuction] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [qrModalOpen, setQrModalOpen] = useState(false)
  const [selectedAuctionForQR, setSelectedAuctionForQR] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'))
      const [auctionsData, productsData] = await Promise.all([
        api.getUserAuctions(user.id),
        api.getUserProducts(user.id)
      ])
      setAuctions(auctionsData)
      setProducts(productsData)
    } catch (error) {
      console.error('Error fetching data:', error)
      setError('فشل في جلب البيانات')
    } finally {
      setLoading(false)
    }
  }

  const handleStartAuction = async (productId) => {
    try {
      await api.startAuction(productId)
      await fetchData()
    } catch (error) {
      setError(error.message)
    }
  }

  const handleEndAuction = async (auctionId) => {
    if (!confirm('هل أنت متأكد من إنهاء هذا المزاد؟')) return

    try {
      await api.endAuction(auctionId)
      await fetchData()
    } catch (error) {
      setError(error.message)
    }
  }

  const handleViewDetails = async (auction) => {
    try {
      const auctionDetails = await api.getAuction(auction.id)
      setSelectedAuction(auctionDetails)
      setDialogOpen(true)
    } catch (error) {
      setError(error.message)
    }
  }

  const handleShowQR = (auction) => {
    setSelectedAuctionForQR(auction)
    setQrModalOpen(true)
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      'active': { label: 'نشط', variant: 'default', color: 'bg-green-100 text-green-800' },
      'ended': { label: 'منتهي', variant: 'secondary', color: 'bg-gray-100 text-gray-800' },
      'pending': { label: 'في الانتظار', variant: 'outline', color: 'bg-yellow-100 text-yellow-800' },
      'cancelled': { label: 'ملغي', variant: 'destructive', color: 'bg-red-100 text-red-800' }
    }
    
    const statusInfo = statusMap[status] || { label: status, variant: 'outline' }
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
  }

  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId)
    return product ? product.name : 'منتج غير معروف'
  }

  const availableProducts = products.filter(product => 
    product.status === 'draft' && 
    !auctions.some(auction => auction.product_id === product.id && auction.status === 'active')
  )

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">المزادات</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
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
          <h1 className="text-3xl font-bold text-gray-900">المزادات</h1>
          <p className="text-gray-600 mt-2">إدارة مزاداتك ومتابعة المزايدات</p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Available Products for Auction */}
      {availableProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>منتجات متاحة للمزاد</CardTitle>
            <CardDescription>
              المنتجات التي يمكن بدء مزاد عليها
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableProducts.map((product) => (
                <div key={product.id} className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">{product.name}</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    سعر البداية: {product.starting_price} د.ك
                  </p>
                  <Button 
                    size="sm" 
                    onClick={() => handleStartAuction(product.id)}
                    className="w-full"
                  >
                    <Play className="h-4 w-4 ml-2" />
                    بدء المزاد
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Auctions */}
      {auctions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {auctions.map((auction) => (
            <Card key={auction.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg">
                      {getProductName(auction.product_id)}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      مزاد #{auction.id.slice(0, 8)}
                    </CardDescription>
                  </div>
                  {getStatusBadge(auction.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">سعر البداية:</span>
                    <span className="font-medium">{auction.starting_price} د.ك</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">أعلى مزايدة:</span>
                    <span className="font-bold text-primary">
                      {auction.current_highest_bid || auction.starting_price} د.ك
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">عدد المزايدات:</span>
                    <div className="flex items-center space-x-1 space-x-reverse">
                      <Users className="h-4 w-4 text-gray-500" />
                      <span>{auction.total_bids}</span>
                    </div>
                  </div>

                  {auction.start_time && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">بدء المزاد:</span>
                      <div className="flex items-center space-x-1 space-x-reverse">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span className="text-xs">
                          {new Date(auction.start_time).toLocaleString('ar')}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex space-x-2 space-x-reverse pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewDetails(auction)}
                      className="flex-1"
                    >
                      <Eye className="h-4 w-4 ml-1" />
                      التفاصيل
                    </Button>
                    
                    {auction.status === 'active' && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleShowQR(auction)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <QrCode className="h-4 w-4 ml-1" />
                          QR
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEndAuction(auction.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Square className="h-4 w-4 ml-1" />
                          إنهاء
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <Gavel className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد مزادات</h3>
            <p className="text-gray-600 mb-6">
              {availableProducts.length > 0 
                ? 'ابدأ مزادك الأول من المنتجات المتاحة أعلاه'
                : 'أضف منتجات أولاً لتتمكن من بدء المزادات'
              }
            </p>
          </CardContent>
        </Card>
      )}

      {/* Auction Details Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تفاصيل المزاد</DialogTitle>
            <DialogDescription>
              معلومات مفصلة عن المزاد والمزايدات
            </DialogDescription>
          </DialogHeader>
          
          {selectedAuction && (
            <div className="space-y-6">
              {/* Auction Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">معلومات المزاد</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">المنتج:</span>
                      <span>{getProductName(selectedAuction.product_id)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">الحالة:</span>
                      {getStatusBadge(selectedAuction.status)}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">سعر البداية:</span>
                      <span>{selectedAuction.starting_price} د.ك</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">أعلى مزايدة:</span>
                      <span className="font-bold text-primary">
                        {selectedAuction.current_highest_bid || selectedAuction.starting_price} د.ك
                      </span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">إحصائيات</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">عدد المزايدات:</span>
                      <span>{selectedAuction.total_bids}</span>
                    </div>
                    {selectedAuction.start_time && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">وقت البداية:</span>
                        <span>{new Date(selectedAuction.start_time).toLocaleString('ar')}</span>
                      </div>
                    )}
                    {selectedAuction.end_time && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">وقت النهاية:</span>
                        <span>{new Date(selectedAuction.end_time).toLocaleString('ar')}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bids List */}
              {selectedAuction.bids && selectedAuction.bids.length > 0 && (
                <div>
                  <h4 className="font-medium mb-3">المزايدات ({selectedAuction.bids.length})</h4>
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {selectedAuction.bids.map((bid, index) => (
                      <div key={bid.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{bid.bidder_name}</p>
                          <p className="text-sm text-gray-600">{bid.bidder_phone}</p>
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-primary">{bid.bid_amount} د.ك</p>
                          <p className="text-xs text-gray-500">
                            {new Date(bid.bid_time).toLocaleString('ar')}
                          </p>
                          {bid.is_winning_bid && (
                            <Badge variant="default" className="mt-1">فائز</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* QR Code Modal */}
      <QRCodeModal 
        auction={selectedAuctionForQR}
        isOpen={qrModalOpen}
        onClose={() => {
          setQrModalOpen(false)
          setSelectedAuctionForQR(null)
        }}
      />
    </div>
  )
}

