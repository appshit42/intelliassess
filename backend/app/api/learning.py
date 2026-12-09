
from fastapi import APIRouter
from pydantic import BaseModel

from app.agents.tutor import tutor_response


router = APIRouter()


class TutorRequest(BaseModel):
    question: str
    topic: str
    student_level: str = "beginner"


@router.post("/tutor")
async def tutor(request: TutorRequest):

    answer = await tutor_response(
        question=request.question,
        topic=request.topic,
        student_level=request.student_level
    )

    return {
        "success": True,
        "answer": answer
    }
