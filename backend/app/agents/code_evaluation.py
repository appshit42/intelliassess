
"""
Code evaluation adapter.

Never execute student code inside the FastAPI process.
Connect this interface to a separately deployed,
hardened execution service before enabling execution.
"""

async def evaluate_code(
    source_code: str,
    language: str,
    test_cases: list
):
    if language not in {"python", "javascript", "java", "cpp"}:
        raise ValueError("Unsupported programming language")

    if not source_code.strip():
        raise ValueError("Code cannot be empty")

    # Safe default: no execution without an isolated judge.
    return {
        "status": "judge_not_configured",
        "message": (
            "Code received. Configure an isolated execution "
            "service to run test cases."
        ),
        "passed": 0,
        "total": len(test_cases),
        "runtime_ms": None,
        "memory_kb": None,
        "requires_review": True
    }
