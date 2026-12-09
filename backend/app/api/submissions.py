
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.database import get_db
from app.models.models import Assessment, Submission
from app.api.auth import get_current_user
from app.agents.answer_evaluation import evaluate_answer
from app.agents.analytics import analyze_performance
from app.agents.code_evaluation import evaluate_code

router = APIRouter(prefix="/api/submissions", tags=["Submissions"])

class SubmissionInput(BaseModel):
    assessment_id: int
    answers: dict[str, str]

@router.post("/")
async def submit(
    data: SubmissionInput,
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    assessment = db.get(Assessment, data.assessment_id)

    if not assessment:
        raise HTTPException(404, "Assessment not found")

    questions = assessment.questions
    total = 0.0
    feedback = {}

    for index, question in enumerate(questions):
        answer = data.answers.get(str(index), "")
        correct = question.get("correct_answer")

        if correct is None:
            feedback[str(index)] = {
                "status": "pending_manual_or_rubric_review",
                "score": None
            }
            continue

        is_correct = str(answer).strip().casefold() == str(
            correct
        ).strip().casefold()

        marks = float(question.get("marks", 1))
        score = marks if is_correct else 0
        total += score

        feedback[str(index)] = {
            "status": "evaluated",
            "correct": is_correct,
            "score": score,
            "max_marks": marks,
            "explanation": question.get("explanation", "")
        }

    submission = Submission(
        user_id=user.id,
        assessment_id=assessment.id,
        answers=data.answers,
        score=total,
        feedback=feedback,
        status="submitted"
    )

    db.add(submission)
    db.commit()
    db.refresh(submission)

    return {
        "submission_id": submission.id,
        "score": total,
        "feedback": feedback
    }

@router.get("/my-results")
def my_results(
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    submissions = db.query(Submission).filter_by(
        user_id=user.id
    ).order_by(Submission.created_at.desc()).all()

    return [
        {
            "id": s.id,
            "assessment_id": s.assessment_id,
            "score": s.score,
            "feedback": s.feedback,
            "date": s.created_at.isoformat()
        }
        for s in submissions
    ]
class CodeSubmissionInput(BaseModel):
    source_code: str
    language: str
    test_cases: list[dict] = []

@router.post("/code")
async def submit_code(
    data: CodeSubmissionInput,
    user = Depends(get_current_user)
):
    if len(data.source_code) > 50000:
        raise HTTPException(413, "Code submission too large")

    if len(data.test_cases) > 50:
        raise HTTPException(400, "Too many test cases")

    try:
        return await evaluate_code(
            data.source_code,
            data.language,
            data.test_cases
        )
    except ValueError as exc:
        raise HTTPException(400, str(exc))