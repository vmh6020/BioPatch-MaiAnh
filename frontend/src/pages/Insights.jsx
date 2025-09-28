import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Activity, Thermometer, Zap, AlertCircle, RefreshCw } from 'lucide-react';
import { mockEMGData, mockTemperatureData, mockActivityData } from '../mock';
import InteractiveChart from '../components/InteractiveChart';

const Insights = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [emgData, setEmgData] = useState(mockEMGData);
  const [temperatureData, setTemperatureData] = useState(mockTemperatureData);
  const [activityData, setActivityData] = useState(mockActivityData);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isLoading, setIsLoading] = useState(false);

  const fetchInsightsData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/insights/default-user`);
      if (response.ok) {
        const data = await response.json();
        
        // Update data if available from API, otherwise use mock data
        if (data.emg_data && data.emg_data.length > 0) {
          setEmgData(data.emg_data);
        }
        if (data.temperature_data && data.temperature_data.length > 0) {
          setTemperatureData(data.temperature_data);
        }
        if (data.activity_data && data.activity_data.length > 0) {
          setActivityData(data.activity_data);
        }
        
        setLastUpdated(new Date(data.last_updated));
      }
    } catch (error) {
      console.error('Error fetching insights data:', error);
      // Keep using mock data if API fails
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Fetch data on component mount
    fetchInsightsData();

    // Set up polling for real-time updates every 30 seconds
    const interval = setInterval(fetchInsightsData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const EMGChart = ({ data }) => {
    return (
      <div className="space-y-4">
        <div>
          <InteractiveChart
            data={data}
            xKey="time"
            yKey="value"
            color="#ef4444"
            title="EMG RMS (µV)"
          />
        </div>
        <div className="bg-red-50 p-3 rounded-lg">
          <p className="text-sm text-red-800">
            <strong>Phân tích:</strong> Mức EMG cao vào buổi sáng cho thấy cơ bắp căng thẳng. 
            AI khuyến nghị tập giãn cơ và liệu pháp TENS cường độ thấp.
          </p>
        </div>
      </div>
    );
  };

  const TemperatureChart = ({ data }) => {
    return (
      <div className="space-y-4">
        <div>
          <InteractiveChart
            data={data}
            xKey="time"
            yKey="value"
            color="#f59e0b"
            title="Nhiệt độ (°C)"
          />
        </div>
        <div className="bg-amber-50 p-3 rounded-lg">
          <p className="text-sm text-amber-800">
            <strong>Phân tích:</strong> Nhiệt độ tăng nhẹ trong các khu vực viêm. 
            AI điều chỉnh liệu pháp để tối ưu hiệu quả chữa trị.
          </p>
        </div>
      </div>
    );
  };

  const ActivityChart = ({ data }) => {
    return (
      <div className="space-y-4">
        <div>
          <div className="w-full h-48 flex items-end space-x-1">
            {data.map((item, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div 
                  className="w-full bg-purple-400 rounded-t"
                  style={{ height: `${(item.activity / 100) * 180}px` }}
                ></div>
                <div className="text-xs text-slate-500 mt-1 rotate-45">
                  {item.time}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-slate-700 mb-2">Lịch sử liệu pháp</h4>
            <div className="flex space-x-1 h-8">
              {data.map((item, index) => (
                <div key={index} className="flex-1 flex flex-col">
                  <div className={`h-3 ${item.tensActive ? 'bg-red-400' : 'bg-gray-200'} rounded-t`}></div>
                  <div className={`h-3 ${item.microcurrentActive ? 'bg-green-400' : 'bg-gray-200'} rounded-b`}></div>
                  <div className="text-xs text-slate-500 text-center mt-1">
                    {item.time}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex space-x-4 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-400 rounded"></div>
              <span>TENS Active</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-400 rounded"></div>
              <span>Microcurrent Active</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const timeRanges = [
    { value: '1h', label: '1 giờ' },
    { value: '6h', label: '6 giờ' },
    { value: '24h', label: '24 giờ' },
    { value: '7d', label: '7 ngày' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Phân tích dữ liệu</h1>
          <p className="text-slate-600">
            Chi tiết tín hiệu sinh học và liệu pháp 
            <span className="text-xs text-slate-500 ml-2">
              Cập nhật lần cuối: {lastUpdated.toLocaleTimeString('vi-VN')}
            </span>
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            onClick={fetchInsightsData}
            disabled={isLoading}
            size="sm"
            variant="outline"
            className="flex items-center space-x-2"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </Button>
          
          <div className="flex space-x-1">
            {timeRanges.map((range) => (
              <Badge
                key={range.value}
                variant={selectedTimeRange === range.value ? "default" : "secondary"}
                className="cursor-pointer hover:bg-slate-600 transition-colors"
                onClick={() => setSelectedTimeRange(range.value)}
              >
                {range.label}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="emg" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="emg" className="flex items-center space-x-2">
            <Activity className="h-4 w-4" />
            <span>Tín hiệu EMG</span>
          </TabsTrigger>
          <TabsTrigger value="temperature" className="flex items-center space-x-2">
            <Thermometer className="h-4 w-4" />
            <span>Nhiệt độ vùng đau</span>
          </TabsTrigger>
          <TabsTrigger value="activity" className="flex items-center space-x-2">
            <Zap className="h-4 w-4" />
            <span>Hoạt động và trị liệu</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="emg" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-red-600" />
                <span>Tín hiệu EMG</span>
                <Badge variant="secondary" className="ml-auto">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  Mức cao
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <EMGChart data={emgData} />
              <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                <h4 className="font-medium text-slate-800 mb-2">Biểu đồ nhiệt độ viêm</h4>
                <div className="grid grid-cols-8 gap-1 mb-2">
                  {Array.from({ length: 64 }, (_, i) => {
                    const intensity = Math.sin(i * 0.3) * 50 + Math.random() * 30 + 30;
                    return (
                      <div
                        key={i}
                        className="aspect-square rounded-sm"
                        style={{
                          backgroundColor: `rgba(${Math.floor(intensity * 2.55)}, ${Math.floor((100 - intensity) * 1.5)}, 0, 0.8)`
                        }}
                      ></div>
                    );
                  })}
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-green-200 rounded shadow-sm"></div>
                    <span>Viêm nhẹ</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-yellow-200 rounded shadow-sm"></div>
                    <span>Viêm trung bình</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-red-200 rounded shadow-sm"></div>
                    <span>Viêm cao</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="temperature" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Thermometer className="h-5 w-5 text-amber-600" />
                <span>Nhiệt độ & Viêm</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TemperatureChart data={temperatureData} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-purple-600" />
                <span>Hoạt động & Dòng điện trị liệu</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ActivityChart data={activityData} />
              <div className="bg-purple-50 p-3 rounded-lg mt-4">
                <p className="text-sm text-purple-800">
                  <strong>Phân tích:</strong> AI tự động kích hoạt liệu pháp dựa trên mức độ hoạt động. 
                  TENS được sử dụng khi hoạt động cao (giảm đau), Microcurrent khi nghỉ ngơi (phục hồi).
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Insights;