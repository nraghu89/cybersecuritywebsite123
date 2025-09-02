from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Initialize LLM Chat
llm_chat = LlmChat(
    api_key=os.environ.get('EMERGENT_LLM_KEY'),
    session_id="cybersecurity-assistant",
    system_message="""You are a cybersecurity compliance expert assistant. Your role is to:
1. Help companies assess their cybersecurity compliance needs
2. Provide guidance on GDPR, PCI DSS, HIPAA, and other frameworks
3. Ask relevant questions to understand their current security posture
4. Recommend appropriate compliance solutions
5. Maintain a professional, knowledgeable tone
Keep responses concise but informative. Always ask follow-up questions to better understand their needs."""
)

# Models
class Lead(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_name: str
    contact_name: str
    email: EmailStr
    phone: Optional[str] = None
    company_size: str
    industry: str
    compliance_frameworks: List[str] = []
    cybersecurity_needs: str
    budget_range: Optional[str] = None
    current_security_tools: Optional[str] = None
    risk_score: Optional[int] = None
    qualification_status: str = "pending"  # pending, qualified, disqualified
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_updated: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ComplianceAssessment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    lead_id: str
    framework: str  # GDPR, PCI DSS, HIPAA, etc.
    questions: List[Dict[str, Any]]
    responses: List[Dict[str, Any]] = []
    score: Optional[int] = None
    maturity_level: Optional[str] = None  # Basic, Intermediate, Advanced
    recommendations: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    message: str
    is_user: bool
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    lead_id: Optional[str] = None

class RiskAssessment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    lead_id: str
    risk_factors: Dict[str, Any]
    overall_score: int  # 1-100
    risk_level: str  # Low, Medium, High, Critical
    recommendations: List[str]
    red_flags: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Request Models
class LeadCreate(BaseModel):
    company_name: str
    contact_name: str
    email: EmailStr
    phone: Optional[str] = None
    company_size: str
    industry: str
    compliance_frameworks: List[str] = []
    cybersecurity_needs: str
    budget_range: Optional[str] = None
    current_security_tools: Optional[str] = None

class ChatRequest(BaseModel):
    session_id: str
    message: str
    lead_id: Optional[str] = None

class ComplianceAssessmentRequest(BaseModel):
    lead_id: str
    framework: str

# Helper Functions
def calculate_risk_score(lead_data: Dict[str, Any]) -> Dict[str, Any]:
    """Calculate risk score based on various factors"""
    score = 50  # Base score
    risk_factors = {}
    red_flags = []
    
    # Company size factor
    size_scores = {
        "startup": 70,
        "small": 60, 
        "medium": 50,
        "large": 40,
        "enterprise": 30
    }
    company_size = lead_data.get('company_size', '').lower()
    if company_size in size_scores:
        score = size_scores[company_size]
        risk_factors['company_size'] = company_size
    
    # Industry risk assessment
    high_risk_industries = ['healthcare', 'finance', 'government', 'defense']
    medium_risk_industries = ['retail', 'education', 'manufacturing']
    
    industry = lead_data.get('industry', '').lower()
    if industry in high_risk_industries:
        score += 20
        risk_factors['industry_risk'] = 'high'
    elif industry in medium_risk_industries:
        score += 10
        risk_factors['industry_risk'] = 'medium'
    else:
        risk_factors['industry_risk'] = 'low'
    
    # Compliance frameworks
    frameworks_count = len(lead_data.get('compliance_frameworks', []))
    if frameworks_count == 0:
        score += 15
        red_flags.append("No compliance frameworks mentioned")
    elif frameworks_count > 3:
        score -= 10  # Lower risk if they're compliance-aware
    
    risk_factors['compliance_awareness'] = frameworks_count
    
    # Budget assessment
    budget = lead_data.get('budget_range', '').lower() 
    if 'no budget' in budget or 'free' in budget:
        score += 25
        red_flags.append("No budget allocated for cybersecurity")
    elif 'enterprise' in budget or 'unlimited' in budget:
        score -= 15
    
    # Cap the score
    score = max(0, min(100, score))
    
    # Determine risk level
    if score >= 80:
        risk_level = "Critical"
    elif score >= 60:
        risk_level = "High"
    elif score >= 40:
        risk_level = "Medium"
    else:
        risk_level = "Low"
    
    recommendations = []
    if score >= 70:
        recommendations.append("Requires immediate security assessment")
        recommendations.append("Consider comprehensive security audit")
    if frameworks_count == 0:
        recommendations.append("Needs compliance framework education")
    if 'no budget' in budget:
        recommendations.append("Budget discussion required before engagement")
    
    return {
        'score': score,
        'risk_level': risk_level,
        'risk_factors': risk_factors,
        'red_flags': red_flags,
        'recommendations': recommendations
    }

def generate_compliance_questions(framework: str) -> List[Dict[str, Any]]:
    """Generate dynamic questions based on compliance framework"""
    questions = {
        'GDPR': [
            {"id": "gdpr_1", "question": "Do you process personal data of EU residents?", "type": "yes_no"},
            {"id": "gdpr_2", "question": "Do you have a Data Protection Officer (DPO)?", "type": "yes_no"},
            {"id": "gdpr_3", "question": "How do you handle data subject access requests?", "type": "text"},
            {"id": "gdpr_4", "question": "Do you have documented privacy policies?", "type": "yes_no"},
            {"id": "gdpr_5", "question": "How do you ensure data minimization?", "type": "text"}
        ],
        'PCI DSS': [
            {"id": "pci_1", "question": "Do you process, store, or transmit credit card data?", "type": "yes_no"},
            {"id": "pci_2", "question": "What is your annual card transaction volume?", "type": "select", "options": ["<20k", "20k-1M", "1M-6M", ">6M"]},
            {"id": "pci_3", "question": "Do you use a secure payment processor?", "type": "yes_no"},
            {"id": "pci_4", "question": "Is your network segmented for payment processing?", "type": "yes_no"},
            {"id": "pci_5", "question": "When was your last PCI assessment?", "type": "text"}
        ],
        'HIPAA': [
            {"id": "hipaa_1", "question": "Do you handle protected health information (PHI)?", "type": "yes_no"},
            {"id": "hipaa_2", "question": "Do you have business associate agreements (BAAs) in place?", "type": "yes_no"},
            {"id": "hipaa_3", "question": "Is PHI encrypted at rest and in transit?", "type": "yes_no"},
            {"id": "hipaa_4", "question": "Do you have access controls for PHI?", "type": "yes_no"},
            {"id": "hipaa_5", "question": "How do you handle breach notifications?", "type": "text"}
        ]
    }
    return questions.get(framework, [])

# API Routes
@api_router.get("/")
async def root():
    return {"message": "CyberSecure AI - Lead Generation Platform"}

@api_router.post("/chat", response_model=Dict[str, Any])
async def chat_with_ai(request: ChatRequest):
    """Handle AI chat interactions"""
    try:
        # Save user message
        user_msg = ChatMessage(
            session_id=request.session_id,
            message=request.message,
            is_user=True,
            lead_id=request.lead_id
        )
        await db.chat_messages.insert_one(user_msg.dict())
        
        # Get AI response
        user_message = UserMessage(text=request.message)
        ai_response = await llm_chat.send_message(user_message)
        
        # Save AI response
        ai_msg = ChatMessage(
            session_id=request.session_id,
            message=ai_response,
            is_user=False,
            lead_id=request.lead_id
        )
        await db.chat_messages.insert_one(ai_msg.dict())
        
        return {
            "response": ai_response,
            "session_id": request.session_id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat error: {str(e)}")

@api_router.post("/leads", response_model=Lead)
async def create_lead(lead_data: LeadCreate):
    """Create a new lead with risk assessment"""
    try:
        # Calculate risk score
        risk_assessment = calculate_risk_score(lead_data.dict())
        
        # Create lead
        lead = Lead(**lead_data.dict())
        lead.risk_score = risk_assessment['score']
        
        # Determine qualification status
        if risk_assessment['score'] >= 80:
            lead.qualification_status = "disqualified"
        elif risk_assessment['score'] >= 60:
            lead.qualification_status = "requires_review"
        else:
            lead.qualification_status = "qualified"
        
        # Save to database
        await db.leads.insert_one(lead.dict())
        
        # Create risk assessment record
        risk_record = RiskAssessment(
            lead_id=lead.id,
            risk_factors=risk_assessment['risk_factors'],
            overall_score=risk_assessment['score'],
            risk_level=risk_assessment['risk_level'],
            recommendations=risk_assessment['recommendations'],
            red_flags=risk_assessment['red_flags']
        )
        await db.risk_assessments.insert_one(risk_record.dict())
        
        return lead
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating lead: {str(e)}")

@api_router.get("/leads", response_model=List[Lead])
async def get_leads():
    """Get all leads"""
    try:
        leads = await db.leads.find().to_list(1000)
        return [Lead(**lead) for lead in leads]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching leads: {str(e)}")

@api_router.get("/leads/{lead_id}", response_model=Lead)
async def get_lead(lead_id: str):
    """Get specific lead"""
    try:
        lead = await db.leads.find_one({"id": lead_id})
        if not lead:
            raise HTTPException(status_code=404, detail="Lead not found")
        return Lead(**lead)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching lead: {str(e)}")

@api_router.post("/assessments", response_model=ComplianceAssessment)
async def create_compliance_assessment(request: ComplianceAssessmentRequest):
    """Create a compliance assessment for a lead"""
    try:
        questions = generate_compliance_questions(request.framework)
        
        assessment = ComplianceAssessment(
            lead_id=request.lead_id,
            framework=request.framework,
            questions=questions
        )
        
        await db.compliance_assessments.insert_one(assessment.dict())
        return assessment
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating assessment: {str(e)}")

@api_router.get("/assessments/{lead_id}", response_model=List[ComplianceAssessment])
async def get_assessments(lead_id: str):
    """Get all assessments for a lead"""
    try:
        assessments = await db.compliance_assessments.find({"lead_id": lead_id}).to_list(100)
        return [ComplianceAssessment(**assessment) for assessment in assessments]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching assessments: {str(e)}")

@api_router.get("/chat-history/{session_id}")
async def get_chat_history(session_id: str):
    """Get chat history for a session"""
    try:
        messages = await db.chat_messages.find({"session_id": session_id}).sort("timestamp", 1).to_list(1000)
        return [ChatMessage(**msg) for msg in messages]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching chat history: {str(e)}")

@api_router.get("/dashboard/stats")
async def get_dashboard_stats():
    """Get dashboard statistics"""
    try:
        total_leads = await db.leads.count_documents({})
        qualified_leads = await db.leads.count_documents({"qualification_status": "qualified"})
        high_risk_leads = await db.leads.count_documents({"risk_score": {"$gte": 60}})
        assessments_count = await db.compliance_assessments.count_documents({})
        
        # Recent leads (last 7 days)
        from datetime import timedelta
        week_ago = datetime.now(timezone.utc) - timedelta(days=7)
        recent_leads = await db.leads.count_documents({"created_at": {"$gte": week_ago}})
        
        return {
            "total_leads": total_leads,
            "qualified_leads": qualified_leads,
            "high_risk_leads": high_risk_leads,
            "assessments_completed": assessments_count,
            "recent_leads": recent_leads
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching dashboard stats: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()