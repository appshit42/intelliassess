
from openai import (
    AsyncOpenAI,
    APIError,
    RateLimitError,
    AuthenticationError
)

from fastapi import HTTPException
from app.core.config import settings


client = AsyncOpenAI(
    api_key=settings.OPENAI_API_KEY
)


async def tutor_response(
    question: str,
    topic: str,
    student_level: str = "beginner"
):

    if not settings.OPENAI_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="OpenAI API key is not configured"
        )

    try:

        response = await client.chat.completions.create(
            model=settings.OPENAI_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are IntelliAssess AI Tutor. "
                        "Explain concepts clearly, adapt to "
                        "the student's level, use examples, "
                        "and offer hints before revealing "
                        "complete solutions."
                    )
                },
                {
                    "role": "user",
                    "content": (
                        f"Topic: {topic}\n"
                        f"Level: {student_level}\n"
                        f"Question: {question}"
                    )
                }
            ],
            temperature=0.7,
            max_tokens=1000
        )

        answer = response.choices[0].message.content

        if not answer:
            raise HTTPException(
                status_code=502,
                detail="AI returned an empty response"
            )

        return answer

    except RateLimitError:
        raise HTTPException(
            status_code=503,
            detail=(
                "AI service is temporarily unavailable "
                "because API quota or rate limits have "
                "been reached."
            )
        )

    except AuthenticationError:
        raise HTTPException(
            status_code=502,
            detail="OpenAI API authentication failed"
        )

    except APIError:
        raise HTTPException(
            status_code=502,
            detail="OpenAI service returned an error"
        )
