from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ── Models ──────────────────────────────────────────────

class ToolNode(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    record_type: str  # Tool, Tool Set, Reference, Process, Chat Log
    lifecycle: str = "Inbox"  # Inbox, Active
    tool_set: List[str] = []  # platform families
    primary_link: Optional[str] = None
    secondary_link: Optional[str] = None
    date_added: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    added_by: Optional[str] = None
    tags: List[str] = []
    summary: str = ""
    last_verified: Optional[str] = None
    next_review: Optional[str] = None
    icon: Optional[str] = None  # lucide icon name

class ToolNodeCreate(BaseModel):
    name: str
    record_type: str
    lifecycle: str = "Inbox"
    tool_set: List[str] = []
    primary_link: Optional[str] = None
    secondary_link: Optional[str] = None
    added_by: Optional[str] = None
    tags: List[str] = []
    summary: str = ""
    icon: Optional[str] = None

class ToolNodeUpdate(BaseModel):
    name: Optional[str] = None
    record_type: Optional[str] = None
    lifecycle: Optional[str] = None
    tool_set: Optional[List[str]] = None
    primary_link: Optional[str] = None
    secondary_link: Optional[str] = None
    tags: Optional[List[str]] = None
    summary: Optional[str] = None
    last_verified: Optional[str] = None
    next_review: Optional[str] = None
    icon: Optional[str] = None

class ToolLink(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    from_tool: str
    to_tool: str
    relationship_type: str  # Requires, Optional, Bundle/Tool Set, Replaces, Related
    notes: str = ""
    next_review: Optional[str] = None

class ToolLinkCreate(BaseModel):
    from_tool: str
    to_tool: str
    relationship_type: str
    notes: str = ""

class DashboardStats(BaseModel):
    total_tools: int
    active_tools: int
    inbox_tools: int
    total_links: int
    tool_sets_count: int
    record_type_counts: dict
    lifecycle_counts: dict
    overdue_reviews: int

# ── Seed Data ───────────────────────────────────────────

SEED_TOOLS = [
    {
        "name": "Claude Pro",
        "record_type": "Tool",
        "lifecycle": "Active",
        "tool_set": ["Claude", "AI Council"],
        "primary_link": "https://claude.ai",
        "secondary_link": "https://docs.anthropic.com",
        "tags": ["AI", "LLM", "API", "Code"],
        "summary": "Primary AI reasoning engine. Claude 3.5 Sonnet for complex analysis, code generation, and strategic planning. Core member of the AI Council.",
        "added_by": "Billy Brasa",
        "icon": "brain",
        "last_verified": "2026-01-15T00:00:00Z",
        "next_review": "2026-04-15T00:00:00Z"
    },
    {
        "name": "Claude API Workers",
        "record_type": "Tool",
        "lifecycle": "Active",
        "tool_set": ["Claude", "AI Council"],
        "primary_link": "https://console.anthropic.com",
        "secondary_link": "https://docs.anthropic.com/en/api",
        "tags": ["AI", "API", "Automation"],
        "summary": "Programmatic Claude access for automated Notion updates, data processing, and background tasks. Auto-update worker for TOOL CHEST.",
        "added_by": "Billy Brasa",
        "icon": "cpu",
        "last_verified": "2026-01-10T00:00:00Z",
        "next_review": "2026-03-10T00:00:00Z"
    },
    {
        "name": "Emergent Platform",
        "record_type": "Tool",
        "lifecycle": "Active",
        "tool_set": ["Emergent", "AI Council"],
        "primary_link": "https://emergent.sh",
        "secondary_link": "https://docs.emergent.sh",
        "tags": ["AI", "Full-Stack", "Deployment", "Code"],
        "summary": "Full-stack AI development platform. Building the Control Room interface. React + FastAPI + MongoDB. Council member for rapid prototyping.",
        "added_by": "Billy Brasa",
        "icon": "rocket",
        "last_verified": "2026-01-20T00:00:00Z",
        "next_review": "2026-02-20T00:00:00Z"
    },
    {
        "name": "GenSpark Pro",
        "record_type": "Tool",
        "lifecycle": "Active",
        "tool_set": ["GenSpark", "AI Council"],
        "primary_link": "https://genspark.ai",
        "secondary_link": "https://genspark.ai/docs",
        "tags": ["AI", "Graphics", "Validation", "Free"],
        "summary": "Unlimited graphic generation for 2026. Stress-testing oracle mirror, schema validation, broken link detection. Council member for QA and visuals.",
        "added_by": "Billy Brasa",
        "icon": "sparkles",
        "last_verified": "2026-01-18T00:00:00Z",
        "next_review": "2026-03-18T00:00:00Z"
    },
    {
        "name": "Notion Workspace",
        "record_type": "Tool",
        "lifecycle": "Active",
        "tool_set": ["Notion"],
        "primary_link": "https://notion.so",
        "secondary_link": "https://developers.notion.com",
        "tags": ["Docs", "Database", "API", "Collaboration"],
        "summary": "Source of truth for TOOL CHEST. Hosts the canonical TOOL CHEST and TOOL CHEST Links databases. All sync flows originate here.",
        "added_by": "Billy Brasa",
        "icon": "file-text",
        "last_verified": "2026-01-20T00:00:00Z",
        "next_review": "2026-02-20T00:00:00Z"
    },
    {
        "name": "Oracle Cloud Infrastructure",
        "record_type": "Tool",
        "lifecycle": "Active",
        "tool_set": ["Oracle Cloud"],
        "primary_link": "https://cloud.oracle.com",
        "secondary_link": "https://docs.oracle.com/en-us/iaas",
        "tags": ["Cloud", "Hosting", "Storage", "Runtime"],
        "summary": "Consumer-facing runtime mirror. 2 OCPUs, 12G RAM, 200G storage. Hosts the low-latency Control Center and WordPress landing at anyuser.org.",
        "added_by": "Billy Brasa",
        "icon": "cloud",
        "last_verified": "2026-01-12T00:00:00Z",
        "next_review": "2026-02-12T00:00:00Z"
    },
    {
        "name": "Google Drive Backup",
        "record_type": "Tool",
        "lifecycle": "Active",
        "tool_set": ["Google"],
        "primary_link": "https://drive.google.com",
        "tags": ["Backup", "Storage", "Recovery"],
        "summary": "Backup state memory for recovery and portability. Stores HTML batch files, state snapshots, and configuration exports.",
        "added_by": "Billy Brasa",
        "icon": "hard-drive",
        "last_verified": "2026-01-15T00:00:00Z",
        "next_review": "2026-04-15T00:00:00Z"
    },
    {
        "name": "WordPress (anyuser.org)",
        "record_type": "Tool",
        "lifecycle": "Active",
        "tool_set": ["Oracle Cloud"],
        "primary_link": "https://anyuser.org",
        "secondary_link": "https://wordpress.org",
        "tags": ["Hosting", "Landing Page", "CMS"],
        "summary": "Public-facing landing page on Oracle. Features the 3D ToolChest login portal. Gateway to the cloud-hosted Control Room.",
        "added_by": "Billy Brasa",
        "icon": "globe",
        "last_verified": "2026-01-10T00:00:00Z",
        "next_review": "2026-02-10T00:00:00Z"
    },
    {
        "name": "TOOL CHEST Database",
        "record_type": "Reference",
        "lifecycle": "Active",
        "tool_set": ["Notion"],
        "primary_link": "https://windy-organ-747.notion.site/ebd//dbbfa2fd2909454abd150f4a828be484",
        "tags": ["Database", "Docs", "Schema"],
        "summary": "Canonical Notion database for all nodes: tools, tool sets, references, processes, and chat logs. Source of truth.",
        "added_by": "Billy Brasa",
        "icon": "database",
        "last_verified": "2026-01-20T00:00:00Z",
        "next_review": "2026-02-20T00:00:00Z"
    },
    {
        "name": "TOOL CHEST Links Database",
        "record_type": "Reference",
        "lifecycle": "Active",
        "tool_set": ["Notion"],
        "primary_link": "https://notion.so",
        "tags": ["Database", "Docs", "Schema"],
        "summary": "Edge/relationship database. Tracks Requires, Optional, Bundle, Replaces, and Related links between nodes.",
        "added_by": "Billy Brasa",
        "icon": "link",
        "last_verified": "2026-01-20T00:00:00Z",
        "next_review": "2026-02-20T00:00:00Z"
    },
    {
        "name": "AI Council Operating Protocol",
        "record_type": "Process",
        "lifecycle": "Active",
        "tool_set": ["AI Council"],
        "primary_link": "https://windy-organ-747.notion.site/ebd//dbbfa2fd2909454abd150f4a828be484",
        "tags": ["Docs", "Process", "Governance"],
        "summary": "Shared operating rules for the TOOL CHEST system. Defines naming, update discipline, promotion protocol, and sync rules for all Council members.",
        "added_by": "Billy Brasa",
        "icon": "scroll",
        "last_verified": "2026-01-20T00:00:00Z",
        "next_review": "2026-03-20T00:00:00Z"
    },
    {
        "name": "Batch 1: Claude Ecosystem HTML",
        "record_type": "Reference",
        "lifecycle": "Active",
        "tool_set": ["Claude", "Google"],
        "primary_link": "https://drive.google.com",
        "tags": ["Docs", "Batch", "Archive"],
        "summary": "Master index HTML document for the Claude ecosystem tools. Stored in Google Drive. Being split into individual Tool records.",
        "added_by": "Billy Brasa",
        "icon": "file-code",
        "last_verified": "2026-01-05T00:00:00Z",
        "next_review": "2026-03-05T00:00:00Z"
    },
    {
        "name": "AI Council Stack",
        "record_type": "Tool Set",
        "lifecycle": "Active",
        "tool_set": ["AI Council"],
        "primary_link": "https://notion.so",
        "tags": ["Bundle", "AI", "Core"],
        "summary": "The complete AI Council: Claude Pro, Claude API Workers, Emergent, GenSpark Pro, and the human operator. Core decision-making unit.",
        "added_by": "Billy Brasa",
        "icon": "users",
        "last_verified": "2026-01-20T00:00:00Z",
        "next_review": "2026-02-20T00:00:00Z"
    },
    {
        "name": "Notion-Oracle Sync Pipeline",
        "record_type": "Process",
        "lifecycle": "Inbox",
        "tool_set": ["Notion", "Oracle Cloud"],
        "tags": ["Sync", "Automation", "Pipeline"],
        "summary": "Upsert records into Oracle based on Notion page URLs. Detect updates via Last edited time. Mirror both TOOL CHEST and Links tables.",
        "added_by": "AI Council",
        "icon": "refresh-cw",
    },
    {
        "name": "HP Laptop Local Environment",
        "record_type": "Tool",
        "lifecycle": "Inbox",
        "tool_set": ["Local"],
        "tags": ["Hardware", "Local", "Development"],
        "summary": "HP Laptop with 1TB SSD, 24G DDR4 RAM, Windows 11, HDMI dual-screen. Hosts the local Control Room shell environment.",
        "added_by": "Billy Brasa",
        "icon": "monitor",
    },
    {
        "name": "Dual-Screen Shell Protocol",
        "record_type": "Process",
        "lifecycle": "Inbox",
        "tool_set": ["Local"],
        "tags": ["Process", "UI", "Multi-Monitor"],
        "summary": "When entering Control Room: primary screen shows HUD, secondary HDMI shows Tool Set environments. Exits cleanly back to Windows desktop.",
        "added_by": "AI Council",
        "icon": "layout",
    },
]

SEED_LINKS = [
    {"from_name": "Claude API Workers", "to_name": "Claude Pro", "relationship_type": "Requires", "notes": "API workers need Claude API access to function."},
    {"from_name": "Emergent Platform", "to_name": "Claude Pro", "relationship_type": "Related", "notes": "Emergent uses Claude for AI-powered development."},
    {"from_name": "GenSpark Pro", "to_name": "Oracle Cloud Infrastructure", "relationship_type": "Related", "notes": "GenSpark validates the Oracle mirror and schema."},
    {"from_name": "TOOL CHEST Database", "to_name": "Notion Workspace", "relationship_type": "Requires", "notes": "Database lives inside Notion workspace."},
    {"from_name": "TOOL CHEST Links Database", "to_name": "Notion Workspace", "relationship_type": "Requires", "notes": "Links database lives inside Notion workspace."},
    {"from_name": "WordPress (anyuser.org)", "to_name": "Oracle Cloud Infrastructure", "relationship_type": "Requires", "notes": "WordPress hosted on Oracle 2 OCPU instance."},
    {"from_name": "Notion-Oracle Sync Pipeline", "to_name": "Notion Workspace", "relationship_type": "Requires", "notes": "Reads from Notion as canonical source."},
    {"from_name": "Notion-Oracle Sync Pipeline", "to_name": "Oracle Cloud Infrastructure", "relationship_type": "Requires", "notes": "Writes mirror data to Oracle."},
    {"from_name": "Batch 1: Claude Ecosystem HTML", "to_name": "Google Drive Backup", "relationship_type": "Requires", "notes": "HTML batch files stored in Google Drive."},
    {"from_name": "AI Council Stack", "to_name": "Claude Pro", "relationship_type": "Bundle/Tool Set", "notes": "Claude Pro is a core Council member."},
    {"from_name": "AI Council Stack", "to_name": "Emergent Platform", "relationship_type": "Bundle/Tool Set", "notes": "Emergent is the build/deploy Council member."},
    {"from_name": "AI Council Stack", "to_name": "GenSpark Pro", "relationship_type": "Bundle/Tool Set", "notes": "GenSpark handles QA and graphics."},
    {"from_name": "HP Laptop Local Environment", "to_name": "Dual-Screen Shell Protocol", "relationship_type": "Related", "notes": "Local laptop runs the shell protocol for dual-screen."},
]

# ── Seed Logic ──────────────────────────────────────────

async def seed_database():
    existing = await db.tool_nodes.count_documents({})
    if existing > 0:
        return

    tool_id_map = {}
    for tool_data in SEED_TOOLS:
        node = ToolNode(**tool_data)
        doc = node.model_dump()
        await db.tool_nodes.insert_one(doc)
        tool_id_map[tool_data["name"]] = node.id

    for link_data in SEED_LINKS:
        from_id = tool_id_map.get(link_data["from_name"], "")
        to_id = tool_id_map.get(link_data["to_name"], "")
        if from_id and to_id:
            link = ToolLink(
                from_tool=from_id,
                to_tool=to_id,
                relationship_type=link_data["relationship_type"],
                notes=link_data["notes"]
            )
            await db.tool_links.insert_one(link.model_dump())

    logger.info(f"Seeded {len(SEED_TOOLS)} tools and {len(SEED_LINKS)} links")

@app.on_event("startup")
async def startup():
    await seed_database()

# ── Tool Node Endpoints ─────────────────────────────────

@api_router.get("/tools", response_model=List[ToolNode])
async def get_tools(
    record_type: Optional[str] = None,
    lifecycle: Optional[str] = None,
    tool_set: Optional[str] = None,
    search: Optional[str] = None,
    tag: Optional[str] = None,
):
    query = {}
    if record_type:
        query["record_type"] = record_type
    if lifecycle:
        query["lifecycle"] = lifecycle
    if tool_set:
        query["tool_set"] = tool_set
    if tag:
        query["tags"] = tag
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"summary": {"$regex": search, "$options": "i"}},
            {"tags": {"$regex": search, "$options": "i"}},
        ]

    tools = await db.tool_nodes.find(query, {"_id": 0}).to_list(500)
    return tools

@api_router.get("/tools/{tool_id}", response_model=ToolNode)
async def get_tool(tool_id: str):
    tool = await db.tool_nodes.find_one({"id": tool_id}, {"_id": 0})
    if not tool:
        raise HTTPException(status_code=404, detail="Tool not found")
    return tool

@api_router.post("/tools", response_model=ToolNode, status_code=201)
async def create_tool(data: ToolNodeCreate):
    node = ToolNode(**data.model_dump())
    doc = node.model_dump()
    await db.tool_nodes.insert_one(doc)
    return node

@api_router.put("/tools/{tool_id}", response_model=ToolNode)
async def update_tool(tool_id: str, data: ToolNodeUpdate):
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    result = await db.tool_nodes.update_one({"id": tool_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Tool not found")
    
    tool = await db.tool_nodes.find_one({"id": tool_id}, {"_id": 0})
    return tool

@api_router.delete("/tools/{tool_id}")
async def delete_tool(tool_id: str):
    result = await db.tool_nodes.delete_one({"id": tool_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Tool not found")
    await db.tool_links.delete_many({"$or": [{"from_tool": tool_id}, {"to_tool": tool_id}]})
    return {"status": "deleted"}

# ── Tool Link Endpoints ──────────────────────────────────

@api_router.get("/links", response_model=List[ToolLink])
async def get_links(tool_id: Optional[str] = None):
    query = {}
    if tool_id:
        query = {"$or": [{"from_tool": tool_id}, {"to_tool": tool_id}]}
    links = await db.tool_links.find(query, {"_id": 0}).to_list(500)
    return links

@api_router.post("/links", response_model=ToolLink, status_code=201)
async def create_link(data: ToolLinkCreate):
    link = ToolLink(**data.model_dump())
    doc = link.model_dump()
    await db.tool_links.insert_one(doc)
    return link

@api_router.delete("/links/{link_id}")
async def delete_link(link_id: str):
    result = await db.tool_links.delete_one({"id": link_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Link not found")
    return {"status": "deleted"}

# ── Dashboard Stats ──────────────────────────────────────

@api_router.get("/dashboard", response_model=DashboardStats)
async def get_dashboard():
    tools = await db.tool_nodes.find({}, {"_id": 0}).to_list(500)
    links = await db.tool_links.count_documents({})

    record_types = {}
    lifecycle_counts = {"Active": 0, "Inbox": 0}
    tool_sets = set()
    overdue = 0
    now = datetime.now(timezone.utc).isoformat()

    for t in tools:
        rt = t.get("record_type", "Unknown")
        record_types[rt] = record_types.get(rt, 0) + 1
        lc = t.get("lifecycle", "Inbox")
        lifecycle_counts[lc] = lifecycle_counts.get(lc, 0) + 1
        for ts in t.get("tool_set", []):
            tool_sets.add(ts)
        nr = t.get("next_review")
        if nr and nr < now:
            overdue += 1

    return DashboardStats(
        total_tools=len(tools),
        active_tools=lifecycle_counts.get("Active", 0),
        inbox_tools=lifecycle_counts.get("Inbox", 0),
        total_links=links,
        tool_sets_count=len(tool_sets),
        record_type_counts=record_types,
        lifecycle_counts=lifecycle_counts,
        overdue_reviews=overdue,
    )

# ── Graph Data ───────────────────────────────────────────

@api_router.get("/graph")
async def get_graph():
    tools = await db.tool_nodes.find({}, {"_id": 0}).to_list(500)
    links = await db.tool_links.find({}, {"_id": 0}).to_list(500)
    
    nodes = [{"id": t["id"], "name": t["name"], "record_type": t.get("record_type", "Tool"), "lifecycle": t.get("lifecycle", "Inbox"), "tool_set": t.get("tool_set", []), "icon": t.get("icon", "box")} for t in tools]
    edges = [{"id": l["id"], "source": l["from_tool"], "target": l["to_tool"], "type": l["relationship_type"], "notes": l.get("notes", "")} for l in links]
    
    return {"nodes": nodes, "edges": edges}

# ── Health ───────────────────────────────────────────────

@api_router.get("/health")
async def health():
    return {"status": "online", "system": "TOOL CHEST Control Room", "version": "1.0.0"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
