import asyncio

from fastapi import HTTPException

from app.core.config import settings
from app.services.gemini import generate_text


async def tutor_response(
    question: str,
    topic: str,
    student_level: str = "beginner"
):
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="Gemini API key is not configured"
        )

    prompt = (
        f"Topic: {topic}\n"
        f"Student level: {student_level}\n"
        f"Question: {question}"
    )
    try:
        answer = await asyncio.to_thread(
            generate_text,
            prompt,
            system_instruction=(
                "You are IntelliAssess AI Tutor. Explain concepts clearly, "
                "adapt to the student's level, use examples, and offer hints "
                "before revealing complete solutions."
            ),
        )
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="Gemini service returned an error"
        ) from exc

    return answer
