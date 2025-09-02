import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import './App.css';

// Components
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Alert, AlertDescription } from './components/ui/alert';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';

// Icons
import { Shield, Bot, Users, TrendingUp, AlertTriangle, CheckCircle, Clock, MessageSquare, Building2, Mail, Phone, MapPin } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Landing Page Component
const LandingPage = () => {
  const [chatMessages, setChatMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [sessionId] = useState(() => `session_${Date.now()}`);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  // Lead form state
  const [leadForm, setLeadForm] = useState({
    company_name: '',
    contact_name: '',
    email: '',
    phone: '',
    company_size: '',
    industry: '',
    compliance_frameworks: [],
    cybersecurity_needs: '',
    budget_range: '',
    current_security_tools: ''
  });

  const sendMessage = async () => {
    if (!currentMessage.trim()) return;
    
    const userMessage = { text: currentMessage, isUser: true, timestamp: new Date() };
    setChatMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setIsTyping(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        session_id: sessionId,
        message: currentMessage
      });
      
      const aiMessage = { text: response.data.response, isUser: false, timestamp: new Date() };
      setChatMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setIsTyping(false);
    }
  };

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/leads`, leadForm);
      toast.success(`Lead created successfully! Risk Score: ${response.data.risk_score}/100`);
      setShowLeadForm(false);
      setLeadForm({
        company_name: '', contact_name: '', email: '', phone: '',
        company_size: '', industry: '', compliance_frameworks: [],
        cybersecurity_needs: '', budget_range: '', current_security_tools: ''
      });
    } catch (error) {
      console.error('Lead creation error:', error);
      toast.error('Failed to create lead. Please try again.');
    }
  };

  const handleFrameworkToggle = (framework) => {
    setLeadForm(prev => ({
      ...prev,
      compliance_frameworks: prev.compliance_frameworks.includes(framework)
        ? prev.compliance_frameworks.filter(f => f !== framework)
        : [...prev.compliance_frameworks, framework]
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      {/* Navigation */}
      <nav className="bg-slate-900/50 backdrop-blur-sm border-b border-slate-700/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-cyan-400" />
              <span className="text-2xl font-bold text-white">CyberSecure AI</span>
            </div>
            <Button 
              onClick={() => setShowLeadForm(true)}
              className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200"
            >
              Get Assessment
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-24 px-6 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-6">
                <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight">
                  AI-Powered
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400"> Cybersecurity</span>
                  <br />Compliance Platform
                </h1>
                <p className="text-xl text-slate-300 leading-relaxed">
                  Automate lead generation, assess compliance readiness, and score risks with our intelligent platform designed for cybersecurity companies.
                </p>
              </div>
              
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2 bg-slate-800/50 rounded-lg px-4 py-2">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <span className="text-slate-300">GDPR Compliance</span>
                </div>
                <div className="flex items-center space-x-2 bg-slate-800/50 rounded-lg px-4 py-2">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <span className="text-slate-300">PCI DSS Assessment</span>
                </div>
                <div className="flex items-center space-x-2 bg-slate-800/50 rounded-lg px-4 py-2">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <span className="text-slate-300">HIPAA Evaluation</span>
                </div>
              </div>
            </div>

            {/* AI Chatbot */}
            <div className="lg:pl-8">
              <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
                <CardHeader className="border-b border-slate-700/50">
                  <div className="flex items-center space-x-3">
                    <Bot className="h-6 w-6 text-cyan-400" />
                    <div>
                      <CardTitle className="text-white">AI Compliance Assistant</CardTitle>
                      <CardDescription className="text-slate-400">
                        Get instant answers about cybersecurity compliance
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="h-96 overflow-y-auto p-6 space-y-4">
                    {chatMessages.length === 0 && (
                      <div className="text-center text-slate-400 py-8">
                        <Bot className="h-12 w-12 mx-auto mb-4 text-slate-500" />
                        <p>Ask me about GDPR, PCI DSS, HIPAA, or any cybersecurity compliance questions!</p>
                      </div>
                    )}
                    {chatMessages.map((msg, idx) => (
                      <div key={idx} className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-sm px-4 py-2 rounded-lg ${
                          msg.isUser 
                            ? 'bg-cyan-600 text-white' 
                            : 'bg-slate-700 text-slate-100'
                        }`}>
                          <p className="text-sm">{msg.text}</p>
                        </div>
                      </div>
                    ))}
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="bg-slate-700 text-slate-100 px-4 py-2 rounded-lg">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-6 border-t border-slate-700/50">
                    <div className="flex space-x-2">
                      <Input
                        value={currentMessage}
                        onChange={(e) => setCurrentMessage(e.target.value)}
                        placeholder="Ask about compliance requirements..."
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                        className="bg-slate-900/50 border-slate-600 text-white placeholder-slate-400"
                      />
                      <Button 
                        onClick={sendMessage}
                        className="bg-cyan-600 hover:bg-cyan-700 text-white px-6"
                      >
                        Send
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 sm:px-8 bg-slate-800/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-6">Comprehensive Compliance Solution</h2>
            <p className="text-xl text-slate-300 max-w-3xl mx-auto">
              From lead capture to risk assessment, our AI-powered platform streamlines your entire compliance workflow
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
              <CardHeader>
                <Bot className="h-12 w-12 text-cyan-400 mb-4" />
                <CardTitle className="text-white">AI Lead Qualification</CardTitle>
                <CardDescription className="text-slate-400">
                  Intelligent chatbot captures and qualifies leads with compliance-focused conversations
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
              <CardHeader>
                <TrendingUp className="h-12 w-12 text-green-400 mb-4" />
                <CardTitle className="text-white">Risk Scoring Engine</CardTitle>
                <CardDescription className="text-slate-400">
                  Automated risk assessment based on company profile, industry, and compliance maturity
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
              <CardHeader>
                <Shield className="h-12 w-12 text-blue-400 mb-4" />
                <CardTitle className="text-white">Compliance Assessment</CardTitle>
                <CardDescription className="text-slate-400">
                  Dynamic questionnaires for GDPR, PCI DSS, HIPAA, and other frameworks
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
              <CardHeader>
                <Users className="h-12 w-12 text-purple-400 mb-4" />
                <CardTitle className="text-white">CRM Integration</CardTitle>
                <CardDescription className="text-slate-400">
                  Seamless integration with AI-Clients.com for automated lead nurturing workflows
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
              <CardHeader>
                <MessageSquare className="h-12 w-12 text-orange-400 mb-4" />
                <CardTitle className="text-white">Live Chat Support</CardTitle>
                <CardDescription className="text-slate-400">
                  Intercom.ai integration for real-time visitor engagement and support escalation
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
              <CardHeader>
                <Mail className="h-12 w-12 text-red-400 mb-4" />
                <CardTitle className="text-white">Email Automation</CardTitle>
                <CardDescription className="text-slate-400">
                  Instantly.ai powered email campaigns with compliance content and follow-ups
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Lead Form Modal */}
      {showLeadForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-center justify-center p-4">
          <Card className="bg-slate-800 border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto relative z-50">
            <CardHeader className="border-b border-slate-700">
              <CardTitle className="text-white text-2xl">Cybersecurity Assessment Request</CardTitle>
              <CardDescription className="text-slate-300">
                Fill out this form to get a personalized compliance and risk assessment
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleLeadSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="company_name" className="text-white">Company Name *</Label>
                    <Input
                      id="company_name"
                      value={leadForm.company_name}
                      onChange={(e) => setLeadForm(prev => ({...prev, company_name: e.target.value}))}
                      required
                      className="bg-slate-900/50 border-slate-600 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact_name" className="text-white">Contact Name *</Label>
                    <Input
                      id="contact_name"
                      value={leadForm.contact_name}
                      onChange={(e) => setLeadForm(prev => ({...prev, contact_name: e.target.value}))}
                      required
                      className="bg-slate-900/50 border-slate-600 text-white"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-white">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={leadForm.email}
                      onChange={(e) => setLeadForm(prev => ({...prev, email: e.target.value}))}
                      required
                      className="bg-slate-900/50 border-slate-600 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-white">Phone</Label>
                    <Input
                      id="phone"
                      value={leadForm.phone}
                      onChange={(e) => setLeadForm(prev => ({...prev, phone: e.target.value}))}
                      className="bg-slate-900/50 border-slate-600 text-white"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="company_size" className="text-white">Company Size *</Label>
                    <select
                      id="company_size"
                      value={leadForm.company_size}
                      onChange={(e) => setLeadForm(prev => ({...prev, company_size: e.target.value}))}
                      required
                      className="w-full px-3 py-2 bg-slate-900/50 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    >
                      <option value="">Select company size</option>
                      <option value="startup">Startup (1-10 employees)</option>
                      <option value="small">Small (11-50 employees)</option>
                      <option value="medium">Medium (51-250 employees)</option>
                      <option value="large">Large (251-1000 employees)</option>
                      <option value="enterprise">Enterprise (1000+ employees)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="industry" className="text-white">Industry *</Label>
                    <select
                      id="industry"
                      value={leadForm.industry}
                      onChange={(e) => setLeadForm(prev => ({...prev, industry: e.target.value}))}
                      required
                      className="w-full px-3 py-2 bg-slate-900/50 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    >
                      <option value="">Select industry</option>
                      <option value="healthcare">Healthcare</option>
                      <option value="finance">Financial Services</option>
                      <option value="retail">Retail/E-commerce</option>
                      <option value="manufacturing">Manufacturing</option>
                      <option value="technology">Technology</option>
                      <option value="education">Education</option>
                      <option value="government">Government</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-white">Compliance Frameworks (Select all that apply)</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {['GDPR', 'PCI DSS', 'HIPAA', 'SOX', 'ISO 27001', 'NIST'].map(framework => (
                      <label key={framework} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={leadForm.compliance_frameworks.includes(framework)}
                          onChange={() => handleFrameworkToggle(framework)}
                          className="w-4 h-4 text-cyan-600 bg-slate-900/50 border-slate-600 rounded focus:ring-cyan-500 focus:ring-2"
                        />
                        <span className="text-slate-300 text-sm">{framework}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cybersecurity_needs" className="text-white">Cybersecurity Needs *</Label>
                  <Textarea
                    id="cybersecurity_needs"
                    value={leadForm.cybersecurity_needs}
                    onChange={(e) => setLeadForm(prev => ({...prev, cybersecurity_needs: e.target.value}))}
                    placeholder="Describe your current cybersecurity challenges and what you're looking to achieve..."
                    required
                    className="bg-slate-900/50 border-slate-600 text-white min-h-[100px]"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="budget_range" className="text-white">Budget Range</Label>
                    <select
                      id="budget_range"
                      value={leadForm.budget_range}
                      onChange={(e) => setLeadForm(prev => ({...prev, budget_range: e.target.value}))}
                      className="w-full px-3 py-2 bg-slate-900/50 border border-slate-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    >
                      <option value="">Select budget range</option>
                      <option value="under_10k">Under $10,000</option>
                      <option value="10k_50k">$10,000 - $50,000</option>
                      <option value="50k_100k">$50,000 - $100,000</option>
                      <option value="100k_500k">$100,000 - $500,000</option>
                      <option value="500k_plus">$500,000+</option>
                      <option value="not_sure">Not sure yet</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="current_security_tools" className="text-white">Current Security Tools</Label>
                    <Input
                      id="current_security_tools"
                      value={leadForm.current_security_tools}
                      onChange={(e) => setLeadForm(prev => ({...prev, current_security_tools: e.target.value}))}
                      placeholder="e.g., Firewalls, Antivirus, SIEM..."
                      className="bg-slate-900/50 border-slate-600 text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowLeadForm(false)}
                    className="border-slate-600 text-slate-300 hover:bg-slate-700"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className="bg-cyan-600 hover:bg-cyan-700 text-white px-8"
                  >
                    Submit Assessment Request
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      <Toaster />
    </div>
  );
};

// Dashboard Component
const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, leadsResponse] = await Promise.all([
        axios.get(`${API}/dashboard/stats`),
        axios.get(`${API}/leads`)
      ]);
      setStats(statsResponse.data);
      setLeads(leadsResponse.data);
    } catch (error) {
      console.error('Dashboard data error:', error);
    }
  };

  const getRiskBadgeColor = (score) => {
    if (score >= 80) return 'bg-red-500';
    if (score >= 60) return 'bg-orange-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'qualified': return 'bg-green-500';
      case 'disqualified': return 'bg-red-500';
      case 'requires_review': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <Button className="bg-cyan-600 hover:bg-cyan-700">
            <TrendingUp className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Total Leads</p>
                  <p className="text-2xl font-bold text-white">{stats.total_leads || 0}</p>
                </div>
                <Users className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Qualified Leads</p>
                  <p className="text-2xl font-bold text-white">{stats.qualified_leads || 0}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">High Risk</p>
                  <p className="text-2xl font-bold text-white">{stats.high_risk_leads || 0}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Assessments</p>
                  <p className="text-2xl font-bold text-white">{stats.assessments_completed || 0}</p>
                </div>
                <Shield className="h-8 w-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">This Week</p>
                  <p className="text-2xl font-bold text-white">{stats.recent_leads || 0}</p>
                </div>
                <Clock className="h-8 w-8 text-cyan-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Leads Table */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Recent Leads</CardTitle>
            <CardDescription className="text-slate-400">
              Latest lead submissions with risk scores and qualification status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left py-3 px-4 text-slate-300">Company</th>
                    <th className="text-left py-3 px-4 text-slate-300">Contact</th>
                    <th className="text-left py-3 px-4 text-slate-300">Industry</th>
                    <th className="text-left py-3 px-4 text-slate-300">Risk Score</th>
                    <th className="text-left py-3 px-4 text-slate-300">Status</th>
                    <th className="text-left py-3 px-4 text-slate-300">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id} className="border-b border-slate-700/50 hover:bg-slate-700/20">
                      <td className="py-3 px-4">
                        <div className="text-white font-medium">{lead.company_name}</div>
                        <div className="text-slate-400 text-xs">{lead.company_size}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-white">{lead.contact_name}</div>
                        <div className="text-slate-400 text-xs">{lead.email}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-300">{lead.industry}</td>
                      <td className="py-3 px-4">
                        <Badge className={`${getRiskBadgeColor(lead.risk_score)} text-white`}>
                          {lead.risk_score}/100
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={`${getStatusBadgeColor(lead.qualification_status)} text-white`}>
                          {lead.qualification_status.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-xs">
                        {new Date(lead.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  );
}

export default App;