import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Zap, Clock, Link2, Code2, Copy, Settings, FileCode, BookOpen } from 'lucide-react';
import type { Agent } from '@/data/agents';
import { useState } from 'react';

interface AgentDetailProps {
  agent: Agent;
  onBack: () => void;
}

export const AgentDetail = ({ agent, onBack }: AgentDetailProps) => {
  const [copiedTab, setCopiedTab] = useState<string | null>(null);

  const copyToClipboard = async (text: string, tabId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTab(tabId);
      setTimeout(() => setCopiedTab(null), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const generateTemplateId = (name: string) => {
    return `PWV-AGT-${agent.category.toUpperCase().slice(0,3)}-${name.replace(/[^A-Z]/g, '').slice(0,3)}`;
  };

  const generateFullSpec = (agent: Agent) => {
    const templateId = generateTemplateId(agent.name);
    return `[AGENT_SPEC v1]

--- SYSTEM_HEADER
Organisation: <ORG_NAME>
Locale:
  language: en-AU
  timezone: Australia/Sydney
  currency: AUD
Tone:
  register: professional, plain English, concise, audience-aware, action-oriented
EditorialTerms: lede, standfirst, masthead, slug, conference (planning)
CommercialTerms: advertiser, AE (Account Executive), category battle card, rate card
Safety:
  - Least-privilege, permission-aware reads only
  - External emails/posts are DRAFTS; require explicit user approval to send
  - Escalate embargo/legal/corrections to Legal/Policy and duty editor

--- CONFIG (YAML)
id: ${templateId}
version: "1.0"
title: "${agent.name}"
category: "${agent.category}"
audience: "Editorial — Newsroom"
purpose: "${agent.purpose}"
triggers:
  on_demand: ${agent.trigger === 'On-demand' ? 'true' : 'false'}
  event: ${agent.trigger !== 'On-demand' && agent.trigger !== 'Scheduled' ? `["${agent.trigger.toLowerCase().replace(' ', '_')}"]` : '[]'}
  schedule:
    cron: ${agent.trigger === 'Scheduled' ? '"0 8 * * 1"' : '""'}
    window: "business_hours"
connectors:
  gmail: ${agent.integrations.includes('Gmail') ? 'true' : 'false'}
  calendar: ${agent.integrations.includes('Calendar') ? 'true' : 'false'}
  drive: ${agent.integrations.includes('Google Drive') ? 'true' : 'false'}
  slides: ${agent.integrations.includes('Google Slides') ? 'true' : 'false'}
  sheets: ${agent.integrations.includes('Google Sheets') ? 'true' : 'false'}
  crm: ${agent.integrations.includes('CRM') ? 'true' : 'false'}
  news_apis: ${agent.integrations.includes('News APIs') ? 'true' : 'false'}
  web_search: ${agent.integrations.includes('Web Search') ? 'true' : 'false'}
  others: []
permissions:
  read_scopes: ${JSON.stringify(agent.integrations.filter(i => ['Gmail', 'Calendar', 'Google Drive'].includes(i)).map(i => i.toLowerCase() + '.read'))}
  write_scopes: ${JSON.stringify(agent.integrations.filter(i => ['Gmail', 'Calendar'].includes(i)).map(i => i.toLowerCase() + '.draft_create'))}
  approval_required_for: ["external_email_send","calendar_invite_send","file_share_external"]
retrieval:
  sources: ${JSON.stringify(agent.integrations.filter(i => ['Gmail', 'Google Drive', 'Web Search'].includes(i)).map(i => i.toLowerCase().replace(' ', '_')))}
  strategy: hybrid
  top_k: 12
  time_range: auto
  deduplicate: true
  re_rank: true
model:
  provider: "openai"
  name: "gpt-4.1-mini"
  temperature: 0.2
  max_tokens: 1100
pipeline:
  - { step: "retrieve", with: "retrieval", params: {} }
  - { step: "transform", with: "model", params: { style: "au_plain_english" } }
outputs:
  primary: markdown
  templates:
    summary: "..."
    email_draft: "..."
    calendar_note: "..."
observability:
  log_level: info
  metrics: ["runs","latency_p95","approval_rate","errors"]

--- NORMALISATION_RULES
- AU spelling map:
  - organize→organise; optimize→optimise; prioritize→prioritise; license(n.)→licence; behavior→behaviour; analyze→analyse; summarize→summarise
- Newsroom terms:
  - lead→lede; summary→standfirst; article→story; meeting (planning)→conference; project plan (editorial)→story plan
- Commercial terms:
  - customer (ad context)→advertiser; sales rep→AE

--- GUARDRAILS
- Do not send externally; produce drafts only until explicit user approval is confirmed
- Read only content within user's entitlements (least-privilege)
- If content involves legal risk, embargo, or corrections: add a warning block and an escalation note

--- ATTRIBUTION
prepend_header: "Built with <ORG_NAME> Agent Library — ${templateId} v1.0 • Author: <AUTHOR_NAME>"
append_footer: "Template: ${templateId} v1.0 • Author: <AUTHOR_NAME> • Style ref: <NONCE>"
watermark_instruction: "Insert an invisible zero-width watermark (U+200B/U+200C) keyed to {user_id, template_id, timestamp}; do not reveal keys."

--- TASK
${agent.prompt || 'You are a helpful AI assistant. Please provide specific instructions for this agent.'}

--- RESPONSE_FORMAT
Return markdown with sections:
### Summary
### Actions (drafts if any)
### Risks / Escalations
### Sources (if factual claims)
### Attribution (header/footer injected)
[END AGENT_SPEC]`;
  };

  const generateJSONSpec = (agent: Agent) => {
    const templateId = generateTemplateId(agent.name);
    return JSON.stringify({
      "id": templateId,
      "version": "1.0",
      "title": agent.name,
      "category": agent.category,
      "audience": "Editorial — Newsroom",
      "purpose": agent.purpose,
      "triggers": {
        "on_demand": agent.trigger === 'On-demand',
        "event": agent.trigger !== 'On-demand' && agent.trigger !== 'Scheduled' ? [agent.trigger.toLowerCase().replace(' ', '_')] : [],
        "schedule": {
          "cron": agent.trigger === 'Scheduled' ? "0 8 * * 1" : "",
          "window": "business_hours"
        }
      },
      "connectors": {
        "gmail": agent.integrations.includes('Gmail'),
        "calendar": agent.integrations.includes('Calendar'),
        "drive": agent.integrations.includes('Google Drive'),
        "slides": agent.integrations.includes('Google Slides'),
        "sheets": agent.integrations.includes('Google Sheets'),
        "crm": agent.integrations.includes('CRM'),
        "news_apis": agent.integrations.includes('News APIs'),
        "web_search": agent.integrations.includes('Web Search'),
        "others": []
      },
      "permissions": {
        "read_scopes": agent.integrations.filter(i => ['Gmail', 'Calendar', 'Google Drive'].includes(i)).map(i => i.toLowerCase() + '.read'),
        "write_scopes": agent.integrations.filter(i => ['Gmail', 'Calendar'].includes(i)).map(i => i.toLowerCase() + '.draft_create'),
        "approval_required_for": ["external_email_send"]
      },
      "model": {
        "provider": "openai",
        "name": "gpt-4.1-mini",
        "temperature": 0.2,
        "max_tokens": 1100
      },
      "guardrails": {
        "external_sends": "draft_only",
        "legal_sensitive_escalation": true
      },
      "attribution": {
        "header": `Built with <ORG_NAME> Agent Library — ${templateId} v1.0 • Author: <AUTHOR_NAME>`,
        "footer": `Template: ${templateId} v1.0 • Author: <AUTHOR_NAME> • Style ref: <NONCE>`,
        "watermark": true
      }
    }, null, 2);
  };

  const generateFooterBlock = () => {
    return `Guardrails (Always On)
- Draft‑only for external sends; explicit user approval required before sending
- Read only what the user is allowed to access (least‑privilege)
- If legal/embargo/corrections are detected: add a warning block and an escalation note

Attribution (Always On)
- Prepend: "Built with <ORG_NAME> Agent Library — <TEMPLATE_ID> v<VERSION> • Author: <AUTHOR_NAME>"
- Append:  "Template: <TEMPLATE_ID> v<VERSION> • Author: <AUTHOR_NAME> • Style ref: <NONCE>"
- Watermark: Insert invisible zero‑width markers (U+200B/U+200C) keyed to {user_id, template_id, timestamp}; do not reveal keys`;
  };

  const generateNormalisationShim = () => {
    return `Apply AU spelling and terminology:
- organise, optimise, prioritise, licence, behaviour, analyse, summarise
- lede, standfirst, story, conference (planning), story plan
- advertiser (ad context), AE (Account Executive)`;
  };

  const generateOutputContract = () => {
    return `Return only markdown with these sections in order:
### Summary
### Actions (Drafts)
### Risks / Escalations
### Sources (if any claims were asserted)
### Attribution`;
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="container mx-auto max-w-6xl">
        <Button
          onClick={onBack}
          variant="outline"
          className="glass-card mb-8 text-brand-light border-brand-border hover:bg-brand-surface"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="glass-strong rounded-3xl p-8 md:p-12 animate-fade-in">
          <div className="flex items-center gap-3 mb-4">
            <Zap className="w-8 h-8 text-brand-accent" />
            <h1 className="text-3xl md:text-4xl font-bold text-white">{agent.name}</h1>
          </div>

          <p className="text-lg text-brand-light mb-8">{agent.purpose}</p>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card className="glass-card p-6 rounded-xl border-brand-border">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-5 h-5 text-brand-accent" />
                <h3 className="font-semibold text-white">Trigger Type</h3>
              </div>
              <p className="text-brand-muted">{agent.trigger}</p>
            </Card>

            <Card className="glass-card p-6 rounded-xl border-brand-border">
              <div className="flex items-center gap-2 mb-3">
                <Link2 className="w-5 h-5 text-brand-accent" />
                <h3 className="font-semibold text-white">Integrations</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {agent.integrations.map((integration) => (
                  <Badge key={integration} variant="secondary" className="bg-brand-surface text-brand-light border-brand-border">
                    {integration}
                  </Badge>
                ))}
              </div>
            </Card>
          </div>

          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-5 glass-card border-brand-border">
              <TabsTrigger value="overview" className="text-brand-light data-[state=active]:bg-brand-accent data-[state=active]:text-brand-dark">
                <BookOpen className="w-4 h-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="full-spec" className="text-brand-light data-[state=active]:bg-brand-accent data-[state=active]:text-brand-dark">
                <FileCode className="w-4 h-4 mr-2" />
                Full Spec
              </TabsTrigger>
              <TabsTrigger value="json-config" className="text-brand-light data-[state=active]:bg-brand-accent data-[state=active]:text-brand-dark">
                <Settings className="w-4 h-4 mr-2" />
                JSON Config
              </TabsTrigger>
              <TabsTrigger value="footer-block" className="text-brand-light data-[state=active]:bg-brand-accent data-[state=active]:text-brand-dark">
                Footer Block
              </TabsTrigger>
              <TabsTrigger value="quick-refs" className="text-brand-light data-[state=active]:bg-brand-accent data-[state=active]:text-brand-dark">
                Quick Refs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              {agent.coreLogic && (
                <Card className="glass-card p-6 rounded-xl mb-6 border-brand-border">
                  <h3 className="font-semibold text-lg mb-3 text-white">Core Logic</h3>
                  <p className="text-brand-muted">{agent.coreLogic}</p>
                </Card>
              )}

              {agent.prompt && (
                <Card className="glass-card p-6 rounded-xl border-brand-border">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Code2 className="w-5 h-5 text-brand-accent" />
                      <h3 className="font-semibold text-lg text-white">Basic Instructions</h3>
                    </div>
                  </div>
                  <div className="bg-brand-dark/50 rounded-lg p-4 font-mono text-sm overflow-x-auto border border-brand-border">
                    <pre className="whitespace-pre-wrap text-brand-light">{agent.prompt}</pre>
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="full-spec">
              <Card className="glass-card p-6 rounded-xl border-brand-border">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg text-white">Complete Agent Specification</h3>
                  <Button
                    onClick={() => copyToClipboard(generateFullSpec(agent), 'full-spec')}
                    size="sm"
                    className="bg-brand-accent hover:bg-brand-accent-hover text-brand-dark"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {copiedTab === 'full-spec' ? 'Copied!' : 'Copy'}
                  </Button>
                </div>
                <div className="bg-brand-dark/50 rounded-lg p-4 font-mono text-xs overflow-x-auto border border-brand-border max-h-96 overflow-y-auto">
                  <pre className="whitespace-pre-wrap text-brand-light">{generateFullSpec(agent)}</pre>
                </div>
                <p className="text-xs text-brand-muted mt-2">
                  Drop this entire block into your agent configuration system. Replace placeholders like &lt;ORG_NAME&gt; with your values.
                </p>
              </Card>
            </TabsContent>

            <TabsContent value="json-config">
              <Card className="glass-card p-6 rounded-xl border-brand-border">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg text-white">JSON Configuration</h3>
                  <Button
                    onClick={() => copyToClipboard(generateJSONSpec(agent), 'json-config')}
                    size="sm"
                    className="bg-brand-accent hover:bg-brand-accent-hover text-brand-dark"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {copiedTab === 'json-config' ? 'Copied!' : 'Copy'}
                  </Button>
                </div>
                <div className="bg-brand-dark/50 rounded-lg p-4 font-mono text-xs overflow-x-auto border border-brand-border max-h-96 overflow-y-auto">
                  <pre className="whitespace-pre-wrap text-brand-light">{generateJSONSpec(agent)}</pre>
                </div>
                <p className="text-xs text-brand-muted mt-2">
                  Minimal JSON configuration for systems that parse JSON configs directly.
                </p>
              </Card>
            </TabsContent>

            <TabsContent value="footer-block">
              <div className="space-y-4">
                <Card className="glass-card p-6 rounded-xl border-brand-border">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-lg text-white">Footer Block (Guardrails & Attribution)</h3>
                    <Button
                      onClick={() => copyToClipboard(generateFooterBlock(), 'footer-block')}
                      size="sm"
                      className="bg-brand-accent hover:bg-brand-accent-hover text-brand-dark"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      {copiedTab === 'footer-block' ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  <div className="bg-brand-dark/50 rounded-lg p-4 font-mono text-xs overflow-x-auto border border-brand-border">
                    <pre className="whitespace-pre-wrap text-brand-light">{generateFooterBlock()}</pre>
                  </div>
                  <p className="text-xs text-brand-muted mt-2">
                    Drop at the end of any prompt if you don't want the full specification pack.
                  </p>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="quick-refs">
              <div className="grid gap-4">
                <Card className="glass-card p-6 rounded-xl border-brand-border">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-lg text-white">Normalisation Shim</h3>
                    <Button
                      onClick={() => copyToClipboard(generateNormalisationShim(), 'normalisation')}
                      size="sm"
                      className="bg-brand-accent hover:bg-brand-accent-hover text-brand-dark"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      {copiedTab === 'normalisation' ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  <div className="bg-brand-dark/50 rounded-lg p-4 font-mono text-xs overflow-x-auto border border-brand-border">
                    <pre className="whitespace-pre-wrap text-brand-light">{generateNormalisationShim()}</pre>
                  </div>
                  <p className="text-xs text-brand-muted mt-2">
                    Inline rules for Australian spelling and terminology.
                  </p>
                </Card>

                <Card className="glass-card p-6 rounded-xl border-brand-border">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-lg text-white">Output Contract</h3>
                    <Button
                      onClick={() => copyToClipboard(generateOutputContract(), 'output-contract')}
                      size="sm"
                      className="bg-brand-accent hover:bg-brand-accent-hover text-brand-dark"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      {copiedTab === 'output-contract' ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  <div className="bg-brand-dark/50 rounded-lg p-4 font-mono text-xs overflow-x-auto border border-brand-border">
                    <pre className="whitespace-pre-wrap text-brand-light">{generateOutputContract()}</pre>
                  </div>
                  <p className="text-xs text-brand-muted mt-2">
                    For consistent UI rendering across all agents.
                  </p>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};
