import requests
import sys
import json
import time
from datetime import datetime

class CyberSecureAPITester:
    def __init__(self, base_url="https://riskscore-ai.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.session_id = f"test_session_{int(time.time())}"

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if not endpoint.startswith('http') else endpoint
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )

    def test_ai_chat(self):
        """Test AI chatbot functionality"""
        test_messages = [
            "Hello, I need help with GDPR compliance",
            "What are the key requirements for PCI DSS?",
            "How can I assess my company's cybersecurity risks?"
        ]
        
        chat_results = []
        for message in test_messages:
            success, response = self.run_test(
                f"AI Chat - '{message[:30]}...'",
                "POST",
                "chat",
                200,
                data={
                    "session_id": self.session_id,
                    "message": message
                }
            )
            chat_results.append(success)
            if success:
                print(f"   AI Response: {response.get('response', 'No response')[:100]}...")
            
            # Small delay between messages to avoid rate limiting
            time.sleep(1)
        
        return all(chat_results)

    def test_lead_creation(self):
        """Test lead creation with risk assessment"""
        test_leads = [
            {
                "company_name": "TechCorp Inc",
                "contact_name": "John Smith",
                "email": "john@techcorp.com",
                "phone": "+1-555-0123",
                "company_size": "medium",
                "industry": "technology",
                "compliance_frameworks": ["GDPR", "ISO 27001"],
                "cybersecurity_needs": "We need help with data protection and security audits",
                "budget_range": "50k_100k",
                "current_security_tools": "Firewalls, Antivirus"
            },
            {
                "company_name": "HealthCare Solutions",
                "contact_name": "Dr. Sarah Johnson",
                "email": "sarah@healthcare.com",
                "phone": "+1-555-0456",
                "company_size": "large",
                "industry": "healthcare",
                "compliance_frameworks": ["HIPAA", "GDPR"],
                "cybersecurity_needs": "HIPAA compliance and patient data protection",
                "budget_range": "100k_500k",
                "current_security_tools": "SIEM, Encryption tools"
            },
            {
                "company_name": "StartupXYZ",
                "contact_name": "Mike Wilson",
                "email": "mike@startupxyz.com",
                "company_size": "startup",
                "industry": "finance",
                "compliance_frameworks": [],
                "cybersecurity_needs": "Basic security setup for financial services",
                "budget_range": "under_10k"
            }
        ]
        
        created_leads = []
        for i, lead_data in enumerate(test_leads):
            success, response = self.run_test(
                f"Create Lead {i+1} - {lead_data['company_name']}",
                "POST",
                "leads",
                200,
                data=lead_data
            )
            if success:
                created_leads.append(response)
                print(f"   Risk Score: {response.get('risk_score', 'N/A')}/100")
                print(f"   Qualification: {response.get('qualification_status', 'N/A')}")
        
        return len(created_leads) > 0, created_leads

    def test_lead_retrieval(self, lead_ids=None):
        """Test lead retrieval endpoints"""
        # Test get all leads
        success_all, all_leads = self.run_test(
            "Get All Leads",
            "GET",
            "leads",
            200
        )
        
        if not success_all:
            return False
        
        print(f"   Found {len(all_leads)} total leads")
        
        # Test get specific lead if we have IDs
        if lead_ids and len(lead_ids) > 0:
            success_specific, specific_lead = self.run_test(
                f"Get Specific Lead - {lead_ids[0]}",
                "GET",
                f"leads/{lead_ids[0]}",
                200
            )
            return success_all and success_specific
        
        return success_all

    def test_compliance_assessment(self, lead_id):
        """Test compliance assessment creation"""
        frameworks = ["GDPR", "PCI DSS", "HIPAA"]
        
        assessment_results = []
        for framework in frameworks:
            success, response = self.run_test(
                f"Create {framework} Assessment",
                "POST",
                "assessments",
                200,
                data={
                    "lead_id": lead_id,
                    "framework": framework
                }
            )
            assessment_results.append(success)
            if success:
                print(f"   Questions generated: {len(response.get('questions', []))}")
        
        return all(assessment_results)

    def test_chat_history(self):
        """Test chat history retrieval"""
        return self.run_test(
            "Get Chat History",
            "GET",
            f"chat-history/{self.session_id}",
            200
        )

    def test_dashboard_stats(self):
        """Test dashboard statistics endpoint"""
        success, stats = self.run_test(
            "Dashboard Statistics",
            "GET",
            "dashboard/stats",
            200
        )
        
        if success:
            expected_keys = ["total_leads", "qualified_leads", "high_risk_leads", "assessments_completed", "recent_leads"]
            for key in expected_keys:
                if key in stats:
                    print(f"   {key}: {stats[key]}")
                else:
                    print(f"   ⚠️  Missing key: {key}")
        
        return success

def main():
    print("🚀 Starting CyberSecure AI Platform API Tests")
    print("=" * 60)
    
    tester = CyberSecureAPITester()
    
    # Test sequence
    print("\n📋 PHASE 1: Basic API Connectivity")
    tester.test_root_endpoint()
    
    print("\n📋 PHASE 2: AI Chatbot Functionality")
    tester.test_ai_chat()
    
    print("\n📋 PHASE 3: Lead Management")
    lead_success, created_leads = tester.test_lead_creation()
    
    if lead_success and created_leads:
        lead_ids = [lead.get('id') for lead in created_leads if lead.get('id')]
        tester.test_lead_retrieval(lead_ids)
        
        # Test compliance assessment with first lead
        if lead_ids:
            print("\n📋 PHASE 4: Compliance Assessments")
            tester.test_compliance_assessment(lead_ids[0])
    else:
        print("\n⚠️  Skipping lead-dependent tests due to lead creation failure")
    
    print("\n📋 PHASE 5: Chat History & Dashboard")
    tester.test_chat_history()
    tester.test_dashboard_stats()
    
    # Final results
    print("\n" + "=" * 60)
    print(f"📊 FINAL RESULTS: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend API is fully functional.")
        return 0
    else:
        failed_tests = tester.tests_run - tester.tests_passed
        print(f"❌ {failed_tests} test(s) failed. Please check the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())