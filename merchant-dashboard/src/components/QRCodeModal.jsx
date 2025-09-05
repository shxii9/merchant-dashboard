import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  QrCode, 
  Download, 
  Share2, 
  Copy, 
  ExternalLink,
  Smartphone,
  Users,
  TrendingUp,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import api from '../lib/api'

export default function QRCodeModal({ auction, isOpen, onClose }) {
  const [qrData, setQrData] = useState(null)
  const [qrImage, setQrImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (isOpen && auction) {
      fetchQRData()
    }
  }, [isOpen, auction])

  const fetchQRData = async () => {
    setLoading(true)
    setError('')
    
    try {
      // جلب معلومات QR Code
      const response = await fetch(`http://localhost:5001/api/qr/auctions/${auction.id}/qr-info`)
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'فشل في جلب بيانات QR Code')
      }
      
      setQrData(data)
      
      // جلب صورة QR Code كـ base64
      const qrResponse = await fetch(`http://localhost:5001/api/qr/auctions/${auction.id}/qr?format=base64`)
      const qrImageData = await qrResponse.json()
      
      if (!qrResponse.ok) {
        throw new Error(qrImageData.error || 'فشل في توليد QR Code')
      }
      
      setQrImage(qrImageData.qr_code)
      
    } catch (error) {
      console.error('Error fetching QR data:', error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCopyUrl = async () => {
    if (qrData?.auction_url) {
      try {
        await navigator.clipboard.writeText(qrData.auction_url)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (error) {
        console.error('Failed to copy URL:', error)
      }
    }
  }

  const handleDownloadQR = () => {
    if (qrImage) {
      const link = document.createElement('a')
      link.href = qrImage
      link.download = `auction_${auction.id.slice(0, 8)}_qr.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleShareUrl = async () => {
    if (navigator.share && qrData?.auction_url) {
      try {
        await navigator.share({
          title: `مزاد ${qrData.product_name}`,
          text: `شارك في مزاد ${qrData.product_name}`,
          url: qrData.auction_url
        })
      } catch (error) {
        console.error('Error sharing:', error)
        // Fallback to copy
        handleCopyUrl()
      }
    } else {
      handleCopyUrl()
    }
  }

  if (!auction) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 space-x-reverse text-xl">
            <QrCode className="h-6 w-6" />
            <span>QR Code للمزاد</span>
          </DialogTitle>
          <DialogDescription>
            مشاركة رابط المزاد مع العملاء عبر QR Code
          </DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">جاري توليد QR Code...</p>
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {qrData && !loading && (
          <div className="space-y-6">
            {/* QR Code Display */}
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-lg">QR Code للمزاد</CardTitle>
                <CardDescription>
                  امسح الكود للوصول المباشر للمزاد
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                {qrImage && (
                  <div className="flex justify-center">
                    <div className="p-4 bg-white rounded-lg border-2 border-gray-200 shadow-sm">
                      <img 
                        src={qrImage} 
                        alt="QR Code" 
                        className="w-48 h-48 mx-auto"
                      />
                    </div>
                  </div>
                )}
                
                <div className="flex justify-center space-x-2 space-x-reverse">
                  <Button onClick={handleDownloadQR} variant="outline" size="sm">
                    <Download className="h-4 w-4 ml-1" />
                    تحميل
                  </Button>
                  <Button onClick={handleShareUrl} variant="outline" size="sm">
                    <Share2 className="h-4 w-4 ml-1" />
                    مشاركة
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Auction Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">معلومات المزاد</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">اسم المنتج:</span>
                    <p className="font-medium">{qrData.product_name}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">سعر البداية:</span>
                    <p className="font-medium">{qrData.starting_price} د.ك</p>
                  </div>
                  <div>
                    <span className="text-gray-600">أعلى مزايدة:</span>
                    <p className="font-medium">
                      {qrData.current_highest_bid ? `${qrData.current_highest_bid} د.ك` : 'لا توجد مزايدات'}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-600">حالة المزاد:</span>
                    <Badge variant={qrData.status === 'active' ? 'default' : 'secondary'}>
                      {qrData.status === 'active' ? 'نشط' : 'غير نشط'}
                    </Badge>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <span className="text-gray-600 text-sm">وصف المنتج:</span>
                  <p className="text-sm mt-1">{qrData.product_description}</p>
                </div>
              </CardContent>
            </Card>

            {/* URL Sharing */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">رابط المزاد</CardTitle>
                <CardDescription>
                  يمكن مشاركة هذا الرابط مباشرة مع العملاء
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2 space-x-reverse p-3 bg-gray-50 rounded-lg">
                  <ExternalLink className="h-4 w-4 text-gray-500 flex-shrink-0" />
                  <code className="text-sm flex-1 break-all">{qrData.auction_url}</code>
                  <Button 
                    onClick={handleCopyUrl} 
                    variant="ghost" 
                    size="sm"
                    className="flex-shrink-0"
                  >
                    {copied ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                
                {copied && (
                  <Alert className="border-green-200 bg-green-50">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      تم نسخ الرابط بنجاح!
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Usage Instructions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center space-x-2 space-x-reverse">
                  <Smartphone className="h-5 w-5" />
                  <span>كيفية الاستخدام</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start space-x-3 space-x-reverse">
                    <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      1
                    </div>
                    <div>
                      <p className="font-medium">مشاركة QR Code</p>
                      <p className="text-gray-600">شارك صورة QR Code في منشور انستغرام أو الستوري</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3 space-x-reverse">
                    <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      2
                    </div>
                    <div>
                      <p className="font-medium">مسح الكود</p>
                      <p className="text-gray-600">العملاء يمسحون الكود بكاميرا الهاتف</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3 space-x-reverse">
                    <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      3
                    </div>
                    <div>
                      <p className="font-medium">المزايدة المباشرة</p>
                      <p className="text-gray-600">يتم توجيههم مباشرة لصفحة المزايدة</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

