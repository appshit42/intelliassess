import asyncio

from app.services.gemini import generate_json


async def generate_assessment(
    subject: str,
    topic: str,
    difficulty: str = "medium",
    count: int = 5
):
    prompt = (
        f"Subject: {subject}\nTopic: {topic}\n"
        f"Difficulty: {difficulty}\nNumber of questions: {count}"
    )
    return await asyncio.to_thread(
        generate_json,
        prompt,
        system_instruction=(
            "Generate educational MCQ questions. Return a JSON object with a "
            "questions array. Each question must contain question, options, "
            "correct_answer, explanation, topic, and difficulty. Options must "
            "be an array of answer strings. Generate exactly the requested count."
        ),
    )
