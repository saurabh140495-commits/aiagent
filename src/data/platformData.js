import {
  Activity, BarChart3, BookOpen, Bot, BriefcaseBusiness, CalendarDays,
  Check, CircleHelp, Clock3, Database, FileText, Headphones, Layers,
  MessageSquareText, Plug, Search, ShieldCheck, Users, Workflow, Zap
} from 'lucide-react'

export const pages = [
  { path: '/', label: 'Home' },
  { path: '/solutions', label: 'Solutions' },
  { path: '/features', label: 'Features' },
  { path: '/use-cases', label: 'Use Cases' },
  { path: '/pricing', label: 'Pricing' },
  { path: '/resources', label: 'Resources' },
  { path: '/about', label: 'About Us' },
  { path: '/contact', label: 'Contact Us' },
  { path: '/sign-in', label: 'Sign In' },
  { path: '/register', label: 'Register' },
  { path: '/faq', label: 'FAQ' },
]

export const solutions = [
  { icon: Headphones, title: 'AI Receptionist', text: 'Answer every call, capture leads, and book appointments around the clock.', path: '/solutions/ai-receptionist', tone: 'purple' },
  { icon: BarChart3, title: 'Sales & Marketing', text: 'Qualify prospects, follow up faster, and keep your pipeline moving.', path: '/use-cases', tone: 'green' },
  { icon: Users, title: 'Human Resources', text: 'Give employees instant answers and simplify everyday HR workflows.', path: '/use-cases', tone: 'blue' },
  { icon: BriefcaseBusiness, title: 'Finance & Accounting', text: 'Process invoices, track payments, and automate routine finance tasks.', path: '/use-cases', tone: 'orange' },
  { icon: Workflow, title: 'Operations', text: 'Connect the tools you use and turn repetitive work into reliable workflows.', path: '/features', tone: 'cyan' },
  { icon: Layers, title: 'Knowledge Management', text: 'Make trusted company knowledge easy for your whole team to find.', path: '/features', tone: 'purple' },
]

export const featureList = [
  { icon: Bot, title: 'Visual Agent Builder', text: 'Build and customize AI agents with an intuitive, no-code studio and live testing playground.', tone: 'purple' },
  { icon: Zap, title: 'Workflow Automation', text: 'Orchestrate multi-step tasks across agents, tools, and human approvals with real-time visibility.', tone: 'green' },
  { icon: Layers, title: 'Knowledge Base (RAG)', text: 'Ground every response in your verified documents, policies, and internal company data.', tone: 'blue' },
  { icon: Plug, title: '100+ Integrations', text: 'Connect Slack, HubSpot, Notion, Google Workspace, Zendesk, Salesforce, and custom APIs.', tone: 'orange' },
  { icon: BarChart3, title: 'Analytics & Monitoring', text: 'Track execution velocity, token usage, success rates, and human-in-the-loop reviews live.', tone: 'cyan' },
  { icon: ShieldCheck, title: 'Secure & Scalable', text: 'Enterprise role-based access, MFA controls, audit trails, and safe deployment guardrails.', tone: 'green' },
]

export const useCases = [
  { icon: Headphones, title: 'AI Receptionist', text: 'Handle calls, capture leads, and book appointments automatically.', path: '/solutions/ai-receptionist', category: 'Customer Service', image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=700&q=80' },
  { icon: Users, title: 'HR Assistant', text: 'Answer employee questions about policies, benefits, and leave requests.', path: '/solutions', category: 'HR', image: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=700&q=80' },
  { icon: BarChart3, title: 'Sales Agent', text: 'Follow up with inbound leads and keep your CRM pipeline updated.', path: '/solutions', category: 'Sales', image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=700&q=80' },
  { icon: FileText, title: 'Finance Agent', text: 'Extract invoice details and send timely payment reminders.', path: '/solutions', category: 'Finance', image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=700&q=80' },
  { icon: Workflow, title: 'Operations Agent', text: 'Coordinate repeatable tasks and keep cross-team workflows moving.', path: '/features', category: 'Operations', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=700&q=80' },
]

export const plans = [
  { name: 'Starter', audience: 'For small businesses', price: '49', agents: '2 AI Agents', items: ['Basic Integrations', '10,000 Monthly Executions', 'Email Support'] },
  { name: 'Growth', audience: 'For growing teams', price: '149', agents: '10 AI Agents', items: ['Visual Workflow Builder', 'Knowledge Base (RAG)', 'Advanced Analytics', '100,000 Monthly Executions'], popular: true },
  { name: 'Business', audience: 'For established companies', price: '399', agents: '30 AI Agents', items: ['All 100+ Integrations', 'Human Approval Workflows', 'Priority Support & SLA', 'Role-Based Access'] },
]

export const testimonials = [
  {
    quote: 'Workforce AI turned our intake desk into a 24/7 operation. Leads are qualified and booked into our calendar in seconds without our team lifting a finger.',
    name: 'Elena Brooks',
    role: 'VP of Operations · Northline Health',
    initials: 'EB',
  },
  {
    quote: 'Having HR, Support, and Finance agents share one orchestration layer finally eliminated our messy patchwork of scripts and disconnected bots.',
    name: 'David Patel',
    role: 'Head of Systems · Maplewood Logistics',
    initials: 'DP',
  },
  {
    quote: 'The visual workflow builder and human review queue gave our compliance team the confidence to deploy AI across real customer workflows in under a week.',
    name: 'Claire Tremblay',
    role: 'Director of Strategy · Boreal Financial',
    initials: 'CT',
  },
]

export const starterAgents = [
  { name: 'AI Receptionist', role: 'Customer service', icon: Headphones, color: 'violet', status: 'Active', state: 'running', runs: '1,284', updated: '2 min ago', model: 'gpt-4o-mini', instructions: 'Welcome inbound visitors, answer approved FAQ questions, qualify urgent requests, and book meetings directly into the shared calendar.' },
  { name: 'Sales Follow-up', role: 'Sales', icon: BarChart3, color: 'mint', status: 'Active', state: 'completed', runs: '842', updated: '18 min ago', model: 'claude-3-5-sonnet', instructions: 'Draft concise, personalized follow-up notes for qualified CRM leads using recent deal context and escalate pricing requests for human review.' },
  { name: 'HR Assistant', role: 'Human resources', icon: Users, color: 'blue', status: 'Paused', state: 'waiting', runs: '316', updated: 'Yesterday', model: 'gemini-2.0-flash', instructions: 'Guide employees through leave policies, benefits, and onboarding checklists strictly grounded in the Employee Handbook.' },
]

export const agentTemplates = [
  { name: 'Customer Support Bot', role: 'Customer support', category: 'Customer Support', description: 'Handle common customer questions and route complex issues to your team.', instructions: 'You are a friendly customer support assistant. Answer clearly using approved company information. Ask a clarifying question when needed and escalate billing, safety, or account access issues to a person.', icon: MessageSquareText, color: 'violet' },
  { name: 'Language Practice Tutor', role: 'Education', category: 'Education', description: 'Practice conversation at the learner’s level with helpful corrections.', instructions: 'You are a patient language tutor. Adapt to the learner’s level, keep the conversation active, and explain corrections kindly with a short example.', icon: BookOpen, color: 'green' },
  { name: 'Inbound Lead Qualifier', role: 'Sales', category: 'Outreach', description: 'Qualify inbound leads and collect the context your sales team needs.', instructions: 'You qualify inbound business leads. Ask concise questions about needs, timing, and fit. Summarize the answers and request consent before scheduling follow-up.', icon: Users, color: 'blue' },
  { name: 'Front Desk Receptionist', role: 'Customer support', category: 'Receptionist', description: 'Welcome visitors, answer common questions, and route requests.', instructions: 'You are a professional virtual receptionist. Welcome each person, answer using approved information, collect only necessary details, and route urgent or unclear requests to a person.', icon: Headphones, color: 'orange' },
  { name: 'Research Assistant', role: 'Operations', category: 'Operations', description: 'Research topics, compare sources, and prepare concise reports.', instructions: 'You are a careful research assistant. Break requests into questions, use trusted sources, distinguish facts from assumptions, and summarize findings with source links.', icon: Search, color: 'cyan' },
  { name: 'Data Processing Agent', role: 'Finance', category: 'Finance', description: 'Organize incoming records and flag missing or inconsistent information.', instructions: 'You review structured business data. Check for missing fields, inconsistent values, and duplicates. Never invent missing information; return a concise list of issues.', icon: Check, color: 'mint' },
  { name: 'Sales Follow-up', role: 'Sales', category: 'Sales', description: 'Draft thoughtful next steps for qualified leads.', instructions: 'You help the sales team prepare relevant, concise follow-ups. Use only the supplied lead context, keep a professional tone, and ask for approval before sending anything.', icon: BarChart3, color: 'green' },
  { name: 'HR Policy Helper', role: 'Human resources', category: 'Operations', description: 'Help employees find policy information and next steps.', instructions: 'You are an HR information assistant. Explain approved policies in plain language, point to the relevant source, protect personal information, and refer sensitive cases to HR.', icon: Users, color: 'blue' },
  { name: 'Document Reviewer', role: 'Operations', category: 'Operations', description: 'Summarize documents and identify items that need review.', instructions: 'Summarize the supplied document, list important dates and obligations, and flag unclear sections. Do not provide legal advice or make commitments on behalf of the company.', icon: FileText, color: 'orange' },
]

export const starterWorkflows = [
  { name: 'Invoice Processing Automation', trigger: 'New invoice received', agent: 'Finance Agent', status: 'Active', runs: '432', updated: '2 min ago' },
  { name: 'Employee Onboarding Flow', trigger: 'New employee added', agent: 'HR Assistant', status: 'Review', runs: '278', updated: '15 min ago' },
  { name: 'Contract Analysis Workflow', trigger: 'Contract uploaded', agent: 'Document Agent', status: 'Active', runs: '193', updated: '1 hr ago' },
  { name: 'Customer Support Agent', trigger: 'New support request', agent: 'AI Receptionist', status: 'Active', runs: '168', updated: '1 hr ago' },
  { name: 'Refund Processing', trigger: 'Refund request created', agent: 'Finance Agent', status: 'Paused', runs: '145', updated: '3 hr ago' },
]

export const sampleKnowledgeSources = [
  { id: 'sample-handbook', name: 'Employee Handbook.pdf', kind: 'Document', detail: 'PDF · 2.4 MB', status: 'Sample indexed', chunks: 142, updated: 'Today', sample: true },
  { id: 'sample-faq', name: 'Support FAQ', kind: 'Website', detail: 'help.northstar.example/faq', status: 'Sample indexed', chunks: 64, updated: 'Yesterday', sample: true },
  { id: 'sample-return', name: 'Return and Refund Policy', kind: 'Text', detail: 'Shared policy note', status: 'Sample indexed', chunks: 23, updated: 'Jun 12', sample: true },
]

export const starterTeamMembers = [
  { id: 'member-jordan', name: 'Jordan Davis', email: 'jordan@northstar.example', role: 'Owner', status: 'Active', joined: 'Jan 08, 2025', initials: 'JD', tone: 'purple' },
  { id: 'member-olivia', name: 'Olivia Chen', email: 'olivia@northstar.example', role: 'Admin', status: 'Active', joined: 'Jan 12, 2025', initials: 'OC', tone: 'blue' },
  { id: 'member-marcus', name: 'Marcus Lee', email: 'marcus@northstar.example', role: 'Builder', status: 'Active', joined: 'Feb 02, 2025', initials: 'ML', tone: 'green' },
  { id: 'member-priya', name: 'Priya Sharma', email: 'priya@northstar.example', role: 'Operator', status: 'Active', joined: 'Feb 18, 2025', initials: 'PS', tone: 'orange' },
  { id: 'member-sam', name: 'Sam Rivera', email: 'sam@northstar.example', role: 'Viewer', status: 'Pending', joined: 'Invite sent today', initials: 'SR', tone: 'red' },
]

export const sampleExecutions = [
  { id: 'run-8f21a9', name: 'Invoice Processing Automation', kind: 'Workflow', state: 'Succeeded', started: 'Today, 10:42 AM', duration: '18.4s', tokens: '2,481', trigger: 'Email received', detail: 'Invoice INV-2048 extracted and routed for approval.', actor: 'Finance Operations' },
  { id: 'run-8f21a8', name: 'Customer Support Agent', kind: 'AI Agent', state: 'Succeeded', started: 'Today, 10:39 AM', duration: '3.2s', tokens: '614', trigger: 'Chat message', detail: 'Answered a question about the return window using the support policy.', actor: 'Website chat' },
  { id: 'run-8f21a7', name: 'Employee Onboarding Flow', kind: 'Workflow', state: 'Needs review', started: 'Today, 10:34 AM', duration: '41.7s', tokens: '3,104', trigger: 'New employee record', detail: 'The start date is missing. A human needs to confirm the onboarding schedule.', actor: 'People Operations' },
  { id: 'run-8f21a6', name: 'Contract Analysis Workflow', kind: 'Workflow', state: 'Failed', started: 'Today, 10:27 AM', duration: '12.1s', tokens: '1,887', trigger: 'Document uploaded', detail: 'The document parser could not read the uploaded file. Check its format and try again.', actor: 'Legal Operations' },
  { id: 'run-8f21a5', name: 'Sales Follow-up Agent', kind: 'AI Agent', state: 'Succeeded', started: 'Today, 10:18 AM', duration: '5.8s', tokens: '932', trigger: 'CRM deal updated', detail: 'Drafted a follow-up email and attached the latest deal notes.', actor: 'Sales' },
  { id: 'run-8f21a4', name: 'Refund Processing', kind: 'Workflow', state: 'Succeeded', started: 'Today, 10:12 AM', duration: '22.6s', tokens: '1,456', trigger: 'Refund request submitted', detail: 'Request checked against the refund policy and sent to the approval queue.', actor: 'Customer Support' },
  { id: 'run-8f21a3', name: 'Knowledge Answer Agent', kind: 'AI Agent', state: 'Failed', started: 'Today, 9:58 AM', duration: '8.9s', tokens: '—', trigger: 'Internal question', detail: 'Knowledge retrieval is not configured for this agent.', actor: 'Internal portal' },
  { id: 'run-8f21a2', name: 'Appointment Setter', kind: 'AI Agent', state: 'Succeeded', started: 'Today, 9:41 AM', duration: '6.3s', tokens: '780', trigger: 'Web form submitted', detail: 'Found an available time and created a meeting draft.', actor: 'Marketing site' },
]

export const integrationCatalog = [
  { name: 'Google Drive', category: 'Knowledge', description: 'Find and use files from your shared drives as trusted agent context.', mark: 'G', tone: 'drive', popular: true },
  { name: 'Slack', category: 'Communication', description: 'Let agents answer questions and send updates in your team channels.', mark: '✣', tone: 'slack', popular: true },
  { name: 'Notion', category: 'Knowledge', description: 'Bring team wikis, project notes, and internal documentation into reach.', mark: 'N', tone: 'notion', popular: true },
  { name: 'HubSpot', category: 'CRM', description: 'Read customer records and keep contact and deal details in sync.', mark: 'H', tone: 'hubspot', popular: false },
  { name: 'Microsoft SharePoint', category: 'Knowledge', description: 'Connect document libraries and company sites for grounded answers.', mark: 'S', tone: 'sharepoint', popular: false },
  { name: 'Gmail', category: 'Communication', description: 'Find relevant email context and prepare responses for your team.', mark: 'M', tone: 'gmail', popular: false },
  { name: 'Airtable', category: 'Productivity', description: 'Use structured workspace data in agent and workflow steps.', mark: 'A', tone: 'airtable', popular: false },
  { name: 'Zendesk', category: 'Support', description: 'Give support agents ticket context and help automate follow-ups.', mark: 'Z', tone: 'zendesk', popular: false },
  { name: 'Microsoft Teams', category: 'Communication', description: 'Send workflow updates and bring team conversations into your workspace.', mark: 'T', tone: 'teams', popular: false },
  { name: 'Confluence', category: 'Knowledge', description: 'Connect team spaces and documentation for searchable agent context.', mark: 'C', tone: 'confluence', popular: false },
  { name: 'Salesforce', category: 'CRM', description: 'Use account, lead, and opportunity data in your automations.', mark: 'S', tone: 'salesforce', popular: false },
  { name: 'Google Calendar', category: 'Productivity', description: 'Check availability and coordinate meetings from workflow steps.', mark: '▦', tone: 'calendar', popular: false },
]

export const workflowNodeTypes = [
  { type: 'Trigger', title: 'Trigger', description: 'Start the workflow from an event', icon: Zap, group: 'Flow control', tone: 'green' },
  { type: 'AI Agent', title: 'AI Agent', description: 'Reason and complete a task', icon: Bot, group: 'AI', tone: 'purple' },
  { type: 'Action', title: 'Action', description: 'Call a connected business tool', icon: Plug, group: 'Tools', tone: 'blue' },
  { type: 'Condition', title: 'Condition', description: 'Branch based on a rule', icon: CircleHelp, group: 'Flow control', tone: 'orange' },
  { type: 'Delay', title: 'Delay', description: 'Wait before the next step', icon: Clock3, group: 'Flow control', tone: 'orange' },
  { type: 'Human Review', title: 'Human Review', description: 'Pause for approval or input', icon: Users, group: 'Human', tone: 'cyan' },
  { type: 'Knowledge Search', title: 'Knowledge Search', description: 'Retrieve relevant company context', icon: Database, group: 'Data', tone: 'blue' },
  { type: 'End', title: 'End', description: 'Finish the workflow', icon: Check, group: 'Flow control', tone: 'green' },
]

export const starterTasks = [
  { id: 't-1', title: 'Review onboarding schedule for Alex M.', agent: 'HR Assistant', priority: 'High', status: 'Review', due: 'Today, 2:00 PM' },
  { id: 't-2', title: 'Approve Q2 vendor invoice INV-2048', agent: 'Finance Agent', priority: 'Medium', status: 'Running', due: 'Today, 4:30 PM' },
  { id: 't-3', title: 'Follow up with Acme Corp inbound lead', agent: 'Sales Follow-up', priority: 'High', status: 'Completed', due: 'Today, 10:15 AM' },
  { id: 't-4', title: 'Verify updated refund policy chunk index', agent: 'AI Receptionist', priority: 'Low', status: 'Todo', due: 'Tomorrow' },
  { id: 't-5', title: 'Inspect PDF parsing error in Contract Flow', agent: 'Document Agent', priority: 'High', status: 'Review', due: 'Today, 3:00 PM' },
  { id: 't-6', title: 'Sync HubSpot deal stage webhooks', agent: 'Sales Follow-up', priority: 'Medium', status: 'Completed', due: 'Yesterday' },
]

export const faqQuestions = [
  ['What is Workforce AI?', 'Workforce AI is an enterprise AI agent platform that helps businesses build, deploy, and manage AI agents for everyday workflows.'],
  ['Do I need coding skills to build AI agents?', 'No. The visual agent builder and workflow tools are designed to help teams get started without writing code.'],
  ['Can I integrate with my existing tools?', 'Yes. Workforce AI connects with common business tools including Slack, HubSpot, Notion, Google Workspace, Zendesk, and Salesforce.'],
  ['Is my data secure and private?', 'Security and privacy are central to our platform with MFA, role-based access, and human review gates. Contact our team to discuss your organization’s requirements.'],
  ['Do you offer a free trial?', 'Yes. You can start a free trial from the registration page and explore the platform before choosing a plan.'],
]
