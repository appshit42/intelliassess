
import json
from openai import AsyncOpenAI
from app.core.config import settings

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

async def generate_assessment(
    subject: str,
    topic: str,
    difficulty: str = "medium",
    count: int = 5
):
    if not settings.OPENAI_API_KEY:
        raise RuntimeError("AI provider is not configured")

    response = await client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        response_format={"type": "json_object"},
        messages=[
            {
                "role": "system",
                "content": """
                Generate educational MCQ questions.
                Return JSON with a questions array.
                Each question must contain:
                question, options, correct_answer,
                explanation, topic, difficulty.
                """
            },
            {
                "role": "user",
                "content": f"""
                Subject: {subject}
                Topic: {topic}
                Difficulty: {difficulty}
                Number of questions: {count}
                """
            }
        ]
    )

    return json.loads(
        response.choices[0].message.content
    )
