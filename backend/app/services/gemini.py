import json

from google import genai
from google.genai import types

from app.core.config import settings


def _get_client():
    if not settings.GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is not configured")
    return genai.Client(api_key=settings.GEMINI_API_KEY)


def generate_text(
    prompt: str,
    *,
    system_instruction: str = "",
    json_response: bool = False,
) -> str:
    """Generate text using the configured Google Gemini model."""
    config = types.GenerateContentConfig(
        system_instruction=system_instruction or None,
        response_mime_type="application/json" if json_response else "text/plain",
        temperature=0.2,
    )
    response = _get_client().models.generate_content(
        model=settings.GEMINI_MODEL,
        contents=prompt,
        config=config,
    )
    if not response.text:
        raise RuntimeError("Gemini returned an empty response")
    return response.text


def generate_json(prompt: str, *, system_instruction: str) -> dict:
    """Generate and parse a JSON object from Gemini."""
    content = generate_text(
        prompt,
        system_instruction=system_instruction,
        json_response=True,
    )
    try:
        result = json.loads(content)
    except json.JSONDecodeError as exc:
        raise RuntimeError("Gemini returned invalid JSON") from exc
    if not isinstance(result, dict):
        raise RuntimeError("Gemini response must be a JSON object")
    return result
