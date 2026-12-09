
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from app.database import get_db
from app.models.models import Assessment
from app.api.auth import get_current_user
from app.agents.assessment import generate_assessment

router = APIRouter(prefix="/api/assessments", tags=["Assessments"])

class GenerateInput(BaseModel):
    subject: str
    topic: str
    difficulty: str = "medium"
    count: int = Field(default=5, ge=1, le=20)


@router.post("/generate")
async def generate(
    data: GenerateInput,
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    print("========== ASSESSMENT DEBUG ==========")
    print("USER ID:", user.id)
    print("USER ROLE:", user.role)
    print("ROLE VALUE:", repr(user.role.value))

    allowed_roles = ("teacher", "admin", "student")

    if user.role.value not in allowed_roles:
        print("ROLE CHECK FAILED")
        raise HTTPException(403, "Access denied")

    print("ROLE CHECK PASSED")

    try:
        generated = await generate_assessment(
            data.subject,
            data.topic,
            data.difficulty,
            data.count
        )

        print("ASSESSMENT GENERATED SUCCESSFULLY")

        assessment = Assessment(
            title=f"{data.subject}: {data.topic}",
            subject=data.subject,
            topic=data.topic,
            difficulty=data.difficulty,
            questions=generated["questions"],
            created_by=user.id
        )

        db.add(assessment)
        db.commit()
        db.refresh(assessment)

        return {
            "id": assessment.id,
            "title": assessment.title,
            "questions": assessment.questions
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as e:
        db.rollback()
        print("ASSESSMENT GENERATION ERROR:", repr(e))
        raise HTTPException(
            status_code=500,
            detail="Assessment generation failed"
        )

@router.get("/")
def list_assessments(
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    items = db.query(Assessment).order_by(
        Assessment.created_at.desc()
    ).limit(100).all()

    return [
        {
            "id": a.id,
            "title": a.title,
            "subject": a.subject,
            "topic": a.topic,
            "difficulty": a.difficulty
        }
        for a in items
    ]

@router.get("/{assessment_id}")
def get_assessment(
    assessment_id: int,
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    query = db.query(Assessment).filter(
        Assessment.id == assessment_id
    )

    if user.role.value != "admin":
        query = query.filter(
            Assessment.created_by == user.id
        )

    assessment = query.first()

    if not assessment:
        raise HTTPException(
            status_code=404,
            detail="Assessment not found"
        )

    questions = [
        {
            "question": q["question"],
            "options": q.get("options", []),
            "topic": q.get("topic")
        }
        for q in assessment.questions
    ]

    return {
        "id": assessment.id,
        "title": assessment.title,
        "questions": questions
    }