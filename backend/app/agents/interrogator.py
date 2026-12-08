from dataclasses import dataclass

from app.services.gemini_client import GeminiClient


@dataclass(frozen=True)
class VerificationQuestion:
    prompt: str
    expected_answer: str


def create_questions(client: GeminiClient, private_details: dict[str, str]) -> list[VerificationQuestion]:
    usable = {key: value for key, value in private_details.items() if value.strip()}
    if len(usable) < 3:
        raise ValueError("Found-item reports need at least three private ownership details.")
    prompts = client.generate_questions(usable).questions[:5]
    answers = iter(usable.values())
    return [
        VerificationQuestion(prompt=prompt, expected_answer=next(answers))
        for prompt in prompts
    ]


def grade_answers(expected: list[str], submitted: list[str]) -> bool:
    if len(expected) != len(submitted) or not expected:
        return False
    return all(
        _normalize(answer) == _normalize(target)
        for answer, target in zip(submitted, expected, strict=True)
    )


def _normalize(value: str) -> str:
    return " ".join(value.casefold().split())
