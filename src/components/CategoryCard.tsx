import { Target, Mail, TrendingUp, Calendar, Search } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface CategoryCardProps {
  category: {
    id: string;
    name: string;
    count: number;
    description: string;
    color: string;
    icon: string;
  };
  onClick: () => void;
}

const iconMap: Record<string, any> = {
  Target,
  Mail,
  TrendingUp,
  Calendar,
  Search,
};

export const CategoryCard = ({ category, onClick }: CategoryCardProps) => {
  const Icon = iconMap[category.icon] || Target;

  return (
    <Card
      onClick={onClick}
      className="glass-card p-6 rounded-2xl cursor-pointer smooth-transition hover:scale-105 hover:border-primary/50 group"
    >
      <div className="flex items-start gap-4">
        <div
          className={`p-3 rounded-xl bg-${category.color}/10 group-hover:bg-${category.color}/20 smooth-transition`}
        >
          <Icon className={`w-6 h-6 text-${category.color}`} />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg">{category.name}</h3>
            <span className="text-sm font-medium text-muted-foreground">
              {category.count}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{category.description}</p>
        </div>
      </div>
    </Card>
  );
};
