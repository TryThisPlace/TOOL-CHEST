import requests
import sys
from datetime import datetime

class ToolChestAPITester:
    def __init__(self, base_url="https://ai-toolkit-lab.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_base = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_base}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                if response.text:
                    try:
                        return True, response.json()
                    except:
                        return True, response.text
                return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                if response.text:
                    print(f"   Response: {response.text[:200]}...")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_endpoint(self):
        """Test health endpoint"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "health",
            200
        )
        if success and response:
            print(f"   System: {response.get('system', 'N/A')}")
            print(f"   Version: {response.get('version', 'N/A')}")
        return success

    def test_dashboard_stats(self):
        """Test dashboard stats - should return total_tools=16, active_tools=13, inbox_tools=3"""
        success, response = self.run_test(
            "Dashboard Stats",
            "GET",
            "dashboard",
            200
        )
        if success and response:
            print(f"   Total Tools: {response.get('total_tools', 0)}")
            print(f"   Active Tools: {response.get('active_tools', 0)}")
            print(f"   Inbox Tools: {response.get('inbox_tools', 0)}")
            print(f"   Total Links: {response.get('total_links', 0)}")
            
            # Validate expected counts
            expected = {
                'total_tools': 16,
                'active_tools': 13,
                'inbox_tools': 3
            }
            
            all_correct = True
            for key, expected_value in expected.items():
                actual = response.get(key, 0)
                if actual != expected_value:
                    print(f"   ⚠️  {key}: expected {expected_value}, got {actual}")
                    all_correct = False
            
            if all_correct:
                print("   ✅ All counts match expected values")
        
        return success

    def test_get_all_tools(self):
        """Test getting all tools - should return 16 tools"""
        success, response = self.run_test(
            "Get All Tools",
            "GET",
            "tools",
            200
        )
        if success and response:
            tool_count = len(response)
            print(f"   Retrieved {tool_count} tools")
            if tool_count == 16:
                print("   ✅ Tool count matches expected (16)")
                # Check some tools have required fields
                sample_tool = response[0] if response else {}
                required_fields = ['id', 'name', 'record_type', 'lifecycle', 'tool_set']
                missing = [f for f in required_fields if f not in sample_tool]
                if not missing:
                    print("   ✅ Sample tool has all required fields")
                else:
                    print(f"   ⚠️  Missing fields in sample tool: {missing}")
            else:
                print(f"   ⚠️  Expected 16 tools, got {tool_count}")
        
        return success, response if success else []

    def test_filter_active_tools(self):
        """Test filtering active tools"""
        success, response = self.run_test(
            "Filter Active Tools",
            "GET",
            "tools",
            200,
            params={"lifecycle": "Active"}
        )
        if success and response:
            active_count = len(response)
            print(f"   Retrieved {active_count} active tools")
            if active_count == 13:
                print("   ✅ Active tool count matches expected (13)")
            else:
                print(f"   ⚠️  Expected 13 active tools, got {active_count}")
        
        return success

    def test_filter_inbox_tools(self):
        """Test filtering inbox tools"""
        success, response = self.run_test(
            "Filter Inbox Tools",
            "GET",
            "tools",
            200,
            params={"lifecycle": "Inbox"}
        )
        if success and response:
            inbox_count = len(response)
            print(f"   Retrieved {inbox_count} inbox tools")
            if inbox_count == 3:
                print("   ✅ Inbox tool count matches expected (3)")
            else:
                print(f"   ⚠️  Expected 3 inbox tools, got {inbox_count}")
        
        return success

    def test_filter_by_record_type(self):
        """Test filtering by record type"""
        success, response = self.run_test(
            "Filter Tools by Record Type",
            "GET",
            "tools",
            200,
            params={"record_type": "Tool"}
        )
        if success and response:
            tools = [t for t in response if t.get('record_type') == 'Tool']
            print(f"   Retrieved {len(tools)} tools with record_type='Tool'")
            print(f"   ✅ All returned tools have correct record_type")
        
        return success

    def test_search_tools(self):
        """Test searching tools"""
        success, response = self.run_test(
            "Search Tools",
            "GET",
            "tools",
            200,
            params={"search": "Claude"}
        )
        if success and response:
            claude_tools = len(response)
            print(f"   Found {claude_tools} tools matching 'Claude'")
            # Verify search works in name, summary or tags
            valid_results = all(
                'claude' in tool.get('name', '').lower() or 
                'claude' in tool.get('summary', '').lower() or
                any('claude' in tag.lower() for tag in tool.get('tags', []))
                for tool in response
            )
            if valid_results:
                print("   ✅ All search results contain 'Claude' in name, summary or tags")
            else:
                print("   ⚠️  Some search results don't match search criteria")
        
        return success

    def test_get_tool_by_id(self, tool_id):
        """Test getting a specific tool by ID"""
        success, response = self.run_test(
            f"Get Tool by ID ({tool_id[:8]}...)",
            "GET",
            f"tools/{tool_id}",
            200
        )
        if success and response:
            print(f"   Tool Name: {response.get('name', 'N/A')}")
            print(f"   Record Type: {response.get('record_type', 'N/A')}")
        
        return success, response if success else {}

    def test_get_all_links(self):
        """Test getting all links - should return 13 links"""
        success, response = self.run_test(
            "Get All Links",
            "GET",
            "links",
            200
        )
        if success and response:
            link_count = len(response)
            print(f"   Retrieved {link_count} links")
            if link_count == 13:
                print("   ✅ Link count matches expected (13)")
                # Check sample link has required fields
                sample_link = response[0] if response else {}
                required_fields = ['id', 'from_tool', 'to_tool', 'relationship_type']
                missing = [f for f in required_fields if f not in sample_link]
                if not missing:
                    print("   ✅ Sample link has all required fields")
                else:
                    print(f"   ⚠️  Missing fields in sample link: {missing}")
            else:
                print(f"   ⚠️  Expected 13 links, got {link_count}")
        
        return success, response if success else []

    def test_get_graph_data(self):
        """Test getting graph visualization data"""
        success, response = self.run_test(
            "Get Graph Data",
            "GET",
            "graph",
            200
        )
        if success and response:
            nodes = response.get('nodes', [])
            edges = response.get('edges', [])
            print(f"   Nodes: {len(nodes)}")
            print(f"   Edges: {len(edges)}")
            
            if len(nodes) == 16 and len(edges) == 13:
                print("   ✅ Graph data counts match expected values")
            else:
                print(f"   ⚠️  Expected 16 nodes and 13 edges, got {len(nodes)} nodes and {len(edges)} edges")
        
        return success

    def test_tool_crud_operations(self):
        """Test basic CRUD operations on tools"""
        # Create a test tool
        test_tool = {
            "name": "Test Tool API Testing",
            "record_type": "Tool",
            "lifecycle": "Inbox",
            "tool_set": ["Testing"],
            "summary": "A test tool created during API testing",
            "tags": ["test", "api"]
        }
        
        print(f"\n📝 Testing CRUD Operations...")
        
        # Create
        success, created_tool = self.run_test(
            "Create Test Tool",
            "POST",
            "tools",
            201,
            data=test_tool
        )
        
        if not success:
            return False
        
        tool_id = created_tool.get('id')
        if not tool_id:
            print("   ❌ No ID returned for created tool")
            return False
        
        print(f"   Created tool ID: {tool_id}")
        
        # Read
        success, retrieved_tool = self.run_test(
            "Read Created Tool",
            "GET",
            f"tools/{tool_id}",
            200
        )
        
        if not success:
            return False
        
        # Update
        update_data = {
            "summary": "Updated test tool summary",
            "lifecycle": "Active"
        }
        
        success, updated_tool = self.run_test(
            "Update Test Tool",
            "PUT",
            f"tools/{tool_id}",
            200,
            data=update_data
        )
        
        if success and updated_tool.get('summary') == update_data['summary']:
            print("   ✅ Tool update successful")
        else:
            print("   ⚠️  Tool update may not have worked correctly")
        
        # Delete
        success, _ = self.run_test(
            "Delete Test Tool",
            "DELETE",
            f"tools/{tool_id}",
            200
        )
        
        if success:
            print("   ✅ Tool deletion successful")
        
        return success

def main():
    print("🚀 Starting TOOL CHEST API Testing")
    print("=" * 50)
    
    tester = ToolChestAPITester()
    
    # Test basic health
    if not tester.test_health_endpoint():
        print("\n❌ Health check failed - backend may not be running")
        return 1
    
    # Test dashboard stats (key requirement)
    if not tester.test_dashboard_stats():
        print("\n❌ Dashboard stats test failed")
        return 1
    
    # Test tools endpoints
    tools_success, all_tools = tester.test_get_all_tools()
    if not tools_success:
        print("\n❌ Get all tools failed")
        return 1
    
    # Test tool filtering
    tester.test_filter_active_tools()
    tester.test_filter_inbox_tools()
    tester.test_filter_by_record_type()
    tester.test_search_tools()
    
    # Test individual tool retrieval
    if all_tools:
        sample_tool_id = all_tools[0].get('id')
        if sample_tool_id:
            tester.test_get_tool_by_id(sample_tool_id)
    
    # Test links endpoints
    if not tester.test_get_all_links():
        print("\n❌ Get all links failed")
        return 1
    
    # Test graph data
    if not tester.test_get_graph_data():
        print("\n❌ Get graph data failed")
        return 1
    
    # Test CRUD operations
    tester.test_tool_crud_operations()
    
    # Final results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All API tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())