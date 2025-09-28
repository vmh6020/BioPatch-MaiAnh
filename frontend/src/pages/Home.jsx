import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Heart, Activity, Thermometer, Zap, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { mockRecoveryData, mockVitalSigns, mockAlerts } from '../mock';
import AnimatedCounter from '../components/AnimatedCounter';
import PainLevelDialog from '../components/PainLevelDialog';
import EnhancedAlertCard from '../components/EnhancedAlertCard';

const Home = () => {
  const [alerts, setAlerts] = useState(mockAlerts);

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'improving':
        return <TrendingUp className="h-5 w-5 text-green-500" />;
      case 'declining':
        return <TrendingDown className="h-5 w-5 text-red-500" />;
      default:
        return <Minus className="h-5 w-5 text-yellow-500" />;
    }
  };

  const handlePainSubmit = (level) => {
    console.log('Pain level submitted:', level);
    // In real app, this would send data to backend
  };

  const handleResolveAlert = (alertId) => {
    setAlerts(alerts.map(alert => 
      alert.id === alertId ? { ...alert, resolved: true } : alert
    ));
  };

  const unreadAlerts = mockAlerts.filter(alert => !alert.resolved);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Bảng điều khiển</h1>
          <p className="text-slate-600">Giám sát tình trạng phục hồi của bạn</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-500">Cập nhật lần cuối</p>
          <p className="text-sm font-medium">
            {new Date(mockRecoveryData.lastUpdated).toLocaleString('vi-VN')}
          </p>
        </div>
      </div>

      {/* Recovery Score Card */}
      <Card className="bg-gradient-to-r from-slate-50 to-slate-100">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Điểm phục hồi hôm nay</span>
            {getStatusIcon(mockRecoveryData.status)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end space-x-4">
            <div className="flex-1">
              <div className={`text-6xl font-bold ${getScoreColor(mockRecoveryData.currentScore)}`}>
                {mockRecoveryData.currentScore}
              </div>
              <div className="text-sm text-slate-600 mt-2">
                Cải thiện {mockRecoveryData.dailyImprovement}% so với hôm qua
              </div>
              <Progress 
                value={mockRecoveryData.currentScore} 
                className="mt-4 h-3"
              />
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="bg-slate-900 hover:bg-slate-800">
                  Cảm thấy thế nào?
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Đánh giá mức độ đau</DialogTitle>
                </DialogHeader>
                <div className="space-y-6">
                  <div className="text-center">
                    <p className="text-sm text-slate-600 mb-4">
                      Hãy đánh giá mức độ đau từ 0 (không đau) đến 10 (đau không chịu được)
                    </p>
                    <div className="text-4xl font-bold text-slate-900 mb-2">
                      {painLevel[0]}
                    </div>
                    <Slider
                      value={painLevel}
                      onValueChange={setPainLevel}
                      max={10}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-slate-500 mt-2">
                      <span>Không đau</span>
                      <span>Đau không chịu được</span>
                    </div>
                  </div>
                  <Button onClick={handlePainSubmit} className="w-full">
                    Ghi nhận
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Vital Signs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">EMG (RMS)</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockVitalSigns.emg.rms} <span className="text-sm font-normal text-slate-500">{mockVitalSigns.emg.unit}</span>
            </div>
            <p className="text-xs text-slate-600">Mức độ co cơ</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nhịp tim</CardTitle>
            <Heart className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockVitalSigns.ppg.heartRate} <span className="text-sm font-normal text-slate-500">{mockVitalSigns.ppg.unit}</span>
            </div>
            <p className="text-xs text-slate-600">HRV: {mockVitalSigns.ppg.hrv}ms</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Phản ứng da (EDA)</CardTitle>
            <Zap className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockVitalSigns.eda.amplitude} <span className="text-sm font-normal text-slate-500">{mockVitalSigns.eda.unit}</span>
            </div>
            <p className="text-xs text-slate-600">Peak: {mockVitalSigns.eda.peakCount}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nhiệt độ vùng đau</CardTitle>
            <Thermometer className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">37.2°C</div>
            <Badge variant="secondary" className="text-xs">
              Viêm nhẹ
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Thao tác nhanh</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start">
              <Activity className="mr-2 h-4 w-4" />
              Bắt đầu phiên TENS
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Zap className="mr-2 h-4 w-4" />
              Kích hoạt Microcurrent
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Heart className="mr-2 h-4 w-4" />
              Kiểm tra tín hiệu
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Cảnh báo gần đây</CardTitle>
            {unreadAlerts.length > 0 && (
              <Badge variant="destructive">
                {unreadAlerts.length} mới
              </Badge>
            )}
          </CardHeader>
          <CardContent>
            {unreadAlerts.length > 0 ? (
              <div className="space-y-3">
                {unreadAlerts.slice(0, 3).map((alert) => (
                  <div key={alert.id} className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">{alert.title}</p>
                      <p className="text-xs text-slate-600">{alert.message}</p>
                    </div>
                  </div>
                ))}
                <Button variant="link" className="text-sm p-0">
                  Xem tất cả cảnh báo →
                </Button>
              </div>
            ) : (
              <p className="text-sm text-slate-600">Không có cảnh báo mới</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Home;