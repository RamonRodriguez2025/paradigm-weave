import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronRight, Zap } from 'lucide-react';
import type { Agent } from '@/data/agents';

interface AgentCardProps {
  agent: Agent;
  onClick: () => void;
}

export const AgentCard = ({ agent, onClick }: AgentCardProps) => {
  return (
    <Card
      onClick={onClick}
      className="glass-card p-6 rounded-xl cursor-pointer smooth-transition hover:scale-[1.02] hover:border-primary/50 group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-lg group-hover:text-primary smooth-transition">
              {agent.name}
            </h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4">{agent.purpose}</p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="text-xs">
              {agent.trigger}
            </Badge>
            {agent.integrations.slice(0, 3).map((integration) => (
              <Badge key={integration} variant="secondary" className="text-xs">
                {integration}
              </Badge>
            ))}
            {agent.integrations.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{agent.integrations.length - 3} more
              </Badge>
            )}
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 smooth-transition" />
      </div>
    </Card>
  );
};
