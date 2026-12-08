from collections.abc import Iterator
from dataclasses import asdict, dataclass


AGENT_NAMES = ("intake", "matching", "interrogator", "risk", "notifier", "handoff")


@dataclass(frozen=True)
class AgentEvent:
    agent: str
    status: str
    result: str


def progress_events() -> Iterator[AgentEvent]:
    for index, name in enumerate(AGENT_NAMES):
        yield AgentEvent(agent=name, status="working", result="Processing case details.")
        result = "Escalating for staff review." if name == "risk" else "Step completed."
        yield AgentEvent(agent=name, status="done", result=result)


def event_payload(event: AgentEvent) -> dict[str, str]:
    return asdict(event)
