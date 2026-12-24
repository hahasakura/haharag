import sys


def test_import_haharag_does_not_eagerly_import_knowledge(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "test-key")
    monkeypatch.delitem(sys.modules, "haharag", raising=False)
    monkeypatch.delitem(sys.modules, "haharag.modules.knowledge", raising=False)

    import haharag

    assert haharag.get_version() == haharag.__version__
    assert "haharag.modules.knowledge" not in sys.modules
