
from typing import TypedDict, Any
from langgraph.graph import StateGraph, START, END
from app.agents.analytics import analyze_performance
from app.agents.recommendation import generate_recommendations

class LearningState(TypedDict, total=False):
    results: list[dict]
    analytics: dict[str, Any]
    recommendations: list[dict]

def analytics_node(state: LearningState):
    return {
        "analytics": analyze_performance(
            state.get("results", [])
        )
    }

def recommendation_node(state: LearningState):
    return {
        "recommendations": generate_recommendations(
            state.get("analytics", {})
        )
    }

builder = StateGraph(LearningState)

builder.add_node("analytics", analytics_node)
builder.add_node("recommendations", recommendation_node)

builder.add_edge(START, "analytics")
builder.add_edge("analytics", "recommendations")
builder.add_edge("recommendations", END)

learning_graph = builder.compile()
