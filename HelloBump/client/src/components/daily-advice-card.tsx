import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AdviceItem {
  type: string;
  title: string;
  content: string;
  icon: string;
}

interface DailyAdviceCardProps {
  advice: AdviceItem[];
}

export default function DailyAdviceCard({ advice }: DailyAdviceCardProps) {
  const getIconElement = (iconName: string) => {
    const iconMap: { [key: string]: string } = {
      'apple-alt': 'fas fa-apple-alt',
      'dumbbell': 'fas fa-dumbbell', 
      'tint': 'fas fa-tint',
      'heart': 'fas fa-heart',
      'bed': 'fas fa-bed',
      'utensils': 'fas fa-utensils',
      'walking': 'fas fa-walking',
      'moon': 'fas fa-moon',
      'seedling': 'fas fa-seedling',
    };
    
    return iconMap[iconName] || 'fas fa-info-circle';
  };

  if (!advice || advice.length === 0) {
    return (
      <Card className="bg-white rounded-2xl soft-shadow mb-6">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Today's Tips</span>
            <Badge variant="secondary" className="bg-soft-pink text-primary-pink">
              New
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <i className="fas fa-lightbulb text-gray-400 text-2xl mb-2"></i>
            <p className="text-gray-500 text-sm">Loading personalized advice...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white rounded-2xl soft-shadow mb-6" data-testid="daily-advice-card">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Today's Tips</span>
          <Badge variant="secondary" className="bg-soft-pink text-primary-pink">
            New
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {advice.slice(0, 3).map((tip, index) => (
            <div key={index} className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-soft-pink rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                <i className={`${getIconElement(tip.icon)} text-primary-pink text-sm`}></i>
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm" data-testid={`tip-title-${index}`}>
                  {tip.title}
                </p>
                <p className="text-gray-600 text-sm" data-testid={`tip-content-${index}`}>
                  {tip.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
