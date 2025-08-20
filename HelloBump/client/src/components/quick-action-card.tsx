import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface QuickActionCardProps {
  title: string;
  subtitle: string;
  progress: number;
  icon: string;
  link: string;
}

export default function QuickActionCard({ 
  title, 
  subtitle, 
  progress, 
  icon, 
  link 
}: QuickActionCardProps) {
  const getIconClass = (iconName: string) => {
    const iconMap: { [key: string]: string } = {
      'pills': 'fas fa-pills',
      'moon': 'fas fa-moon',
      'heart-pulse': 'fas fa-heartbeat',
      'utensils': 'fas fa-utensils',
      'dumbbell': 'fas fa-dumbbell',
      'book': 'fas fa-book',
    };
    
    return iconMap[iconName] || 'fas fa-circle';
  };

  return (
    <Link to={link}>
      <Card className="bg-white rounded-2xl soft-shadow cursor-pointer hover:scale-105 transition-transform">
        <CardContent className="p-4">
          <div className="w-12 h-12 bg-soft-pink rounded-2xl flex items-center justify-center mb-3">
            <i className={`${getIconClass(icon)} text-primary-pink`}></i>
          </div>
          <h4 className="font-semibold text-sm mb-1" data-testid={`card-title-${title.toLowerCase()}`}>
            {title}
          </h4>
          <p className="text-gray-600 text-xs mb-3" data-testid={`card-subtitle-${title.toLowerCase()}`}>
            {subtitle}
          </p>
          <div>
            <Progress 
              value={progress} 
              className="h-1"
              data-testid={`card-progress-${title.toLowerCase()}`}
            />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
