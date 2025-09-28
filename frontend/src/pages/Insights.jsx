import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Activity, Thermometer, Zap, AlertCircle, RefreshCw, Search, ZoomIn } from 'lucide-react';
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
    const maxValue = Math.max(...data.map(d => d.value));
    const minValue = Math.min(...data.map(d => d.value));
    const avgValue = (data.reduce((sum, d) => sum + d.value, 0) / data.length).toFixed(1);
    const peakTimes = data.filter(d => d.value > avgValue * 1.2).map(d => d.time);

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Biểu đồ EMG - Điện cơ đồ</h3>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="bg-red-100 text-red-700">
              <AlertCircle className="h-3 w-3 mr-1" />
              Highlight Peaks
            </Badge>
          </div>
        </div>
        
        {/* EMG Bar Chart */}
        <div className="w-full h-48 bg-slate-50 rounded-lg p-4">
          <div className="flex items-end justify-between h-full space-x-1">
            {data.map((item, index) => {
              const height = (item.value / maxValue) * 100;
              const isPeak = item.value > avgValue * 1.2;
              return (
                <div key={index} className="flex-1 flex flex-col items-center relative">
                  <div className="relative">
                    {isPeak && (
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
                        <AlertCircle className="h-4 w-4 text-red-500" />
                      </div>
                    )}
                    <div 
                      className={`w-full rounded-t transition-all duration-300 ${
                        isPeak ? 'bg-red-400 shadow-lg' : 'bg-gray-300'
                      }`}
                      style={{ height: `${height}%`, minHeight: '4px' }}
                    ></div>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 transform -rotate-45 origin-left">
                    {item.time}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-4 my-4">
          <div className="text-center p-3 bg-white rounded-lg border">
            <div className="text-2xl font-bold text-slate-800">{maxValue} µV</div>
            <div className="text-sm text-slate-600">Giá trị cao nhất</div>
          </div>
          <div className="text-center p-3 bg-white rounded-lg border">
            <div className="text-2xl font-bold text-slate-800">{minValue} µV</div>
            <div className="text-sm text-slate-600">Giá trị thấp nhất</div>
          </div>
          <div className="text-center p-3 bg-white rounded-lg border">
            <div className="text-2xl font-bold text-slate-800">{avgValue} µV</div>
            <div className="text-sm text-slate-600">Trung bình</div>
          </div>
        </div>

        {/* Analysis */}
        <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-400">
          <p className="text-sm text-red-800">
            <strong>Phân tích:</strong> Phát hiện {peakTimes.length} đỉnh căng cơ trong ngày, 
            tập trung vào các khung giờ {peakTimes.slice(0, 3).join(', ')}. 
            Mức EMG ổn định ở các thời điểm còn lại.
          </p>
        </div>
      </div>
    );
  };

  const TemperatureChart = ({ data }) => {
    const maxValue = Math.max(...data.map(d => d.value));
    const minValue = Math.min(...data.map(d => d.value));
    const avgValue = (data.reduce((sum, d) => sum + d.value, 0) / data.length).toFixed(1);
    const peakTime = data.find(d => d.value === maxValue)?.time || "08:00";

    // Generate inflammation level data based on temperature
    const inflammationData = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'].map(time => {
      const temp = data.find(d => d.time === time)?.value || 36.8;
      let level = 'green'; // mild
      if (temp > 37.3) level = 'red'; // high
      else if (temp > 37.0) level = 'yellow'; // moderate
      return { time, level, temp };
    });

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Nhiệt độ vùng đau</h3>
          <div className="flex items-center space-x-2">
            <button className="p-1 hover:bg-gray-100 rounded"><Search className="h-4 w-4" /></button>
            <button className="p-1 hover:bg-gray-100 rounded"><ZoomIn className="h-4 w-4" /></button>
            <button className="p-1 hover:bg-gray-100 rounded"><RefreshCw className="h-4 w-4" /></button>
          </div>
        </div>
        
        {/* Temperature Bar Chart */}
        <div className="w-full h-48 bg-slate-50 rounded-lg p-4">
          <div className="flex items-end justify-between h-full space-x-2">
            {data.map((item, index) => {
              const height = ((item.value - 36.0) / (38.0 - 36.0)) * 100;
              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-full bg-amber-400 rounded-t transition-all duration-300"
                    style={{ height: `${Math.max(height, 5)}%` }}
                  ></div>
                  <div className="text-xs text-slate-500 mt-1 transform -rotate-45 origin-left">
                    {item.time}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-white rounded-lg border">
            <div className="text-2xl font-bold text-slate-800">{maxValue.toFixed(1)}°C</div>
            <div className="text-sm text-slate-600">Giá trị cao nhất</div>
          </div>
          <div className="text-center p-3 bg-white rounded-lg border">
            <div className="text-2xl font-bold text-slate-800">{minValue.toFixed(1)}°C</div>
            <div className="text-sm text-slate-600">Giá trị thấp nhất</div>
          </div>
          <div className="text-center p-3 bg-white rounded-lg border">
            <div className="text-2xl font-bold text-slate-800">{avgValue}°C</div>
            <div className="text-sm text-slate-600">Trung bình</div>
          </div>
        </div>

        {/* Analysis */}
        <div className="bg-amber-50 p-4 rounded-lg border-l-4 border-amber-400">
          <p className="text-sm text-amber-800">
            <strong>Phân tích:</strong> Nhiệt độ đạt đỉnh vào {peakTime} ({maxValue.toFixed(1)}°C) cho thấy viêm cao. 
            Xu hướng giảm dần về cuối ngày là dấu hiệu tích cực.
          </p>
        </div>

        {/* Inflammation Level Over Time */}
        <div className="bg-white p-4 rounded-lg border">
          <h4 className="font-medium text-slate-800 mb-3">Mức độ viêm theo thời gian</h4>
          <div className="flex justify-between items-center mb-3">
            {inflammationData.map((item, index) => (
              <div key={index} className="flex flex-col items-center">
                <div 
                  className={`w-8 h-8 rounded shadow-sm ${
                    item.level === 'green' ? 'bg-green-300' : 
                    item.level === 'yellow' ? 'bg-yellow-300' : 'bg-red-300'
                  }`}
                ></div>
                <div className="text-xs text-slate-500 mt-1">{item.time}</div>
              </div>
            ))}
          </div>
          <div className="flex justify-center space-x-6 text-xs text-slate-600 mt-4">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-green-300 rounded"></div>
              <span>Viêm nhẹ</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-yellow-300 rounded"></div>
              <span>Viêm trung bình</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-red-300 rounded"></div>
              <span>Viêm cao</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ActivityChart = ({ data }) => {
    const maxActivity = Math.max(...data.map(d => d.activity));
    const avgActivity = data.reduce((sum, d) => sum + d.activity, 0) / data.length;
    const peaks = data.filter(d => d.activity > avgActivity * 1.5);

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Hoạt động & Dòng điện trị liệu</h3>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="bg-purple-100 text-purple-700">
              <AlertCircle className="h-3 w-3 mr-1" />
              Highlight Peaks
            </Badge>
          </div>
        </div>

        {/* Activity Bar Chart with varying heights */}
        <div className="w-full h-48 bg-slate-50 rounded-lg p-4">
          <div className="flex items-end justify-between h-full space-x-1">
            {data.map((item, index) => {
              const height = (item.activity / maxActivity) * 100;
              const isPeak = item.activity > avgActivity * 1.5;
              const isSpike = item.activity > avgActivity * 1.8; // Red warning threshold
              
              return (
                <div key={index} className="flex-1 flex flex-col items-center relative">
                  <div className="relative">
                    {isPeak && (
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
                        <div className={`h-4 w-4 rounded-full flex items-center justify-center ${
                          isSpike ? 'bg-red-500 text-white animate-pulse' : 'bg-orange-400 text-white'
                        }`}>
                          <AlertCircle className="h-3 w-3" />
                        </div>
                      </div>
                    )}
                    <div 
                      className={`w-full rounded-t transition-all duration-300 ${
                        isSpike ? 'bg-red-500 shadow-lg animate-pulse' : 
                        isPeak ? 'bg-orange-400 shadow-md' : 'bg-purple-300'
                      }`}
                      style={{ height: `${Math.max(height, 5)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 transform -rotate-45 origin-left">
                    {item.time}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Therapy History Timeline */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-slate-700">Lịch sử liệu pháp</h4>
          <div className="flex justify-between items-center h-12 bg-white rounded-lg border p-2">
            {data.map((item, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div className="w-full h-3 flex">
                  <div 
                    className={`h-full flex-1 ${item.tensActive ? 'bg-red-400' : 'bg-gray-200'} rounded-l`}
                  ></div>
                  <div 
                    className={`h-full flex-1 ${item.microcurrentActive ? 'bg-green-400' : 'bg-gray-200'} rounded-r`}
                  ></div>
                </div>
                <div className="text-xs text-slate-500 mt-1">{item.time}</div>
              </div>
            ))}
          </div>
          
          <div className="flex justify-center space-x-6 text-xs text-slate-600">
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

        {/* Analysis */}
        <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-400">
          <p className="text-sm text-purple-800">
            <strong>Phân tích:</strong> AI tự động kích hoạt liệu pháp dựa trên mức độ hoạt động. 
            TENS được sử dụng khi hoạt động cao (giảm đau), Microcurrent khi nghỉ ngơi (phục hồi). 
            {peaks.length > 0 && (
              <span className="text-red-700 font-medium"> Phát hiện {peaks.length} đỉnh hoạt động cao cần theo dõi.</span>
            )}
          </p>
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