import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Lightbulb, Heart, Dumbbell, Clock, ExternalLink, CheckCircle2, Play, BookOpen, Link } from 'lucide-react';
import { mockRecommendations } from '../mock';
import ExerciseModal from '../components/ExerciseModal';

const Recommendations = () => {
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-green-100 text-green-800';
    }
  };

  const getPriorityIcon = (type) => {
    switch (type) {
      case 'therapy':
        return <Heart className="h-5 w-5 text-red-600" />;
      case 'lifestyle':
        return <Clock className="h-5 w-5 text-blue-600" />;
      case 'exercise':
        return <Dumbbell className="h-5 w-5 text-green-600" />;
      default:
        return <Lightbulb className="h-5 w-5 text-yellow-600" />;
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'therapy':
        return 'Liệu pháp';
      case 'lifestyle':
        return 'Lối sống';
      case 'exercise':
        return 'Bài tập';
      default:
        return 'Tổng quát';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Gợi ý & lời khuyên</h1>
        <p className="text-slate-600">Khuyến nghị được cá nhân hóa dựa trên dữ liệu của bạn</p>
      </div>

      {/* AI Insights Summary */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Lightbulb className="h-5 w-5 text-blue-600" />
            <span>Phân tích AI hôm nay</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <p className="text-slate-700">
              Dựa trên dữ liệu EMG và nhiệt độ, AI phát hiện cơ cổ của bạn đang có xu hướng cải thiện. 
              Tuy nhiên, vẫn có 3 đỉnh căng cơ cần chú ý.
            </p>
            <div className="flex space-x-2">
              <Badge className="bg-green-100 text-green-800">Phục hồi tốt</Badge>
              <Badge className="bg-yellow-100 text-yellow-800">Cần theo dõi căng cơ</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">Khuyến nghị cho ngày mai</h2>
        
        {mockRecommendations.map((rec, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  {getPriorityIcon(rec.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3">
                        <h3 className="font-semibold text-slate-900">{rec.title}</h3>
                        <Badge className={getPriorityColor(rec.priority)}>
                          {rec.priority === 'high' ? 'Ưu tiên cao' : 
                           rec.priority === 'medium' ? 'Ưu tiên trung bình' : 'Ưu tiên thấp'}
                        </Badge>
                        <Badge variant="outline">
                          {getTypeLabel(rec.type)}
                        </Badge>
                      </div>
                      <p className="text-slate-600">{rec.description}</p>
                      {rec.videoUrl && (
                        <Button variant="link" className="p-0 h-auto text-blue-600">
                          <ExternalLink className="h-4 w-4 mr-1" />
                          Xem hướng dẫn video
                        </Button>
                      )}
                    </div>
                    <Button variant="outline" size="sm">
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      Đã thực hiện
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Exercise Programs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Dumbbell className="h-5 w-5 text-green-600" />
            <span>Chương trình bài tập phục hồi</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Bài tập giãn cơ cổ</h4>
              <p className="text-sm text-slate-600 mb-3">
                5 động tác giãn cơ cổ và vai, mỗi động tác giữ 15 giây
              </p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Thời gian: 10 phút</span>
                <Button size="sm" variant="outline">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Xem chi tiết
                </Button>
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Tăng cường cơ sâu</h4>
              <p className="text-sm text-slate-600 mb-3">
                Bài tập tăng cường cơ sâu cổ để cải thiện tư thế
              </p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Thời gian: 15 phút</span>
                <Button size="sm" variant="outline">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Xem chi tiết
                </Button>
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Yoga trị liệu</h4>
              <p className="text-sm text-slate-600 mb-3">
                Chuỗi động tác yoga nhẹ nhàng cho vùng cổ vai
              </p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Thời gian: 20 phút</span>
                <Button size="sm" variant="outline">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Xem chi tiết
                </Button>
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Massage tự thực hiện</h4>
              <p className="text-sm text-slate-600 mb-3">
                Kỹ thuật massage điểm kích hoạt để giảm căng cơ
              </p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Thời gian: 8 phút</span>
                <Button size="sm" variant="outline">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Xem chi tiết
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lifestyle Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="h-5 w-5 text-blue-600" />
            <span>Lời khuyên lối sống</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Tư thế làm việc</h4>
              <p className="text-sm text-blue-800">
                Điều chỉnh màn hình máy tính ngang tầm mắt và nghỉ 5 phút mỗi 30 phút
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-medium text-green-900 mb-2">Giấc ngủ</h4>
              <p className="text-sm text-green-800">
                Sử dụng gối hỗ trợ cổ và duy trì tư thế ngủ nghiêng hoặc ngửa
              </p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-medium text-purple-900 mb-2">Quản lý stress</h4>
              <p className="text-sm text-purple-800">
                Thực hành hít thở sâu 5 phút mỗi ngày để giảm căng thẳng cơ
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Recommendations;