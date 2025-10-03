import { useState } from 'react';
import { Search, Sparkles, Brain, Zap, Shield } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { categories, agents } from '@/data/agents';
import { CategoryCard } from '@/components/CategoryCard';
import { AgentCard } from '@/components/AgentCard';
import { AgentDetail } from '@/components/AgentDetail';

const Index = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);

  const filteredAgents = agents.filter((agent) => {
    const matchesSearch =
      searchQuery === '' ||
      agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.purpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = !selectedCategory || agent.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const selectedAgentData = selectedAgent 
    ? agents.find(a => a.id === selectedAgent) 
    : null;

  if (selectedAgentData) {
    return <AgentDetail agent={selectedAgentData} onBack={() => setSelectedAgent(null)} />;
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-transparent opacity-50" />
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 glass-card px-4 py-2 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Paradigm Weave AI Playbook</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 gradient-text">
              Your Digital Teammates
            </h1>
            
            <p className="text-xl text-brand-light mb-8 max-w-2xl mx-auto">
              Discover 207 ready-to-use AI agents organised for Australian newsrooms and commercial teams. 
              Automate tasks, find information, and manage complex workflows with proper guardrails and attribution.
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto glass-strong rounded-2xl p-2">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-muted" />
              <Input
                type="text"
                placeholder="Search for an agent type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 bg-transparent border-0 text-lg text-brand-light placeholder-brand-muted focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <div className="glass-card p-6 rounded-2xl smooth-transition hover:scale-105">
              <Brain className="w-10 h-10 text-category-productivity mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">The "Organisation Brain"</h3>
              <p className="text-sm text-brand-muted">
                Understands teams, stories, and terminology while respecting least-privilege permissions
              </p>
            </div>
            <div className="glass-card p-6 rounded-2xl smooth-transition hover:scale-105">
              <Zap className="w-10 h-10 text-category-email mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">The "Toolbelt"</h3>
              <p className="text-sm text-brand-muted">
                Seamlessly uses everyday applications to perform multi-step tasks in a single action
              </p>
            </div>
            <div className="glass-card p-6 rounded-2xl smooth-transition hover:scale-105">
              <Shield className="w-10 h-10 text-category-sales mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">The "Plan"</h3>
              <p className="text-sm text-brand-muted">
                Independently creates and executes multi-step plans to achieve goals, adapting as needed
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 px-4">
        <div className="container mx-auto">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center text-white">
              Browse by Category
            </h2>
            <p className="text-center text-brand-muted mb-12 max-w-2xl mx-auto">
              {selectedCategory 
                ? `Showing ${filteredAgents.length} agents in ${categories.find(c => c.id === selectedCategory)?.name}`
                : 'Select a category to explore specialized agents'}
            </p>

            {!selectedCategory && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                {categories.map((category) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    onClick={() => setSelectedCategory(category.id)}
                  />
                ))}
              </div>
            )}

            {selectedCategory && (
              <div className="mb-8">
                <Button
                  variant="outline"
                  onClick={() => setSelectedCategory(null)}
                  className="glass-card"
                >
                  ← Back to Categories
                </Button>
              </div>
            )}

            {/* Agents Grid */}
            {(selectedCategory || searchQuery) && (
              <div className="space-y-4">
                <h3 className="text-2xl font-semibold mb-6 text-white">
                  {searchQuery ? 'Search Results' : 'Available Agents'}
                </h3>
                {filteredAgents.length === 0 ? (
                  <div className="glass-card p-12 rounded-2xl text-center">
                    <p className="text-brand-muted">
                      No agents found matching your criteria
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {filteredAgents.map((agent) => (
                      <AgentCard
                        key={agent.id}
                        agent={agent}
                        onClick={() => setSelectedAgent(agent.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto glass-strong rounded-3xl p-12 text-center animate-glow">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-white">
              Ready to Get Started?
            </h2>
            <p className="text-lg text-brand-muted mb-8 max-w-2xl mx-auto">
              Choose from our library of 207 pre-built agent templates and start automating 
              your workflows today.
            </p>
            <Button size="lg" className="bg-brand-accent hover:bg-brand-accent-hover text-brand-dark px-8 py-6 text-lg rounded-xl">
              Explore All Agents
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
