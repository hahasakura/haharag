"""显式注册业务和知识 ORM 映射，供 Schema 初始化与测试独立装配。"""

from importlib import import_module

from haharag.infrastructure.postgres.base import BusinessBase, KnowledgeBase

MODEL_MODULES = (
    "haharag.modules.agents.models.definitions",
    "haharag.modules.agents.models.sessions",
    "haharag.modules.agents.models.cooperation",
    "haharag.modules.agents.models.inputs",
    "haharag.modules.agents.models.attachments",
    "haharag.modules.agents.models.turns",
    "haharag.modules.agents.models.runs",
    "haharag.modules.agents.models.sandbox",
    "haharag.modules.agents.models.messages",
    "haharag.modules.agents.models.feedback",
    "haharag.modules.workspace.models",
    "haharag.modules.identity.models",
    "haharag.modules.extensions.skills.models",
    "haharag.modules.extensions.mcp.models",
    "haharag.modules.models.tables",
    "haharag.modules.system.models",
    "haharag.modules.background_jobs.models",
    "haharag.modules.schedules.models",
    "haharag.modules.knowledge.models",
)


def load_models() -> tuple:
    """加载全部映射并返回两个独立 metadata。"""
    for module in MODEL_MODULES:
        import_module(module)
    return BusinessBase.metadata, KnowledgeBase.metadata
