
def generate_recommendations(analytics: dict):
    recommendations = []

    for topic, data in analytics.items():
        score = data["average"]

        if score < 50:
            priority = "high"
            action = "Review fundamentals and practice basic exercises"
        elif score < 75:
            priority = "medium"
            action = "Practice intermediate exercises and take a quiz"
        else:
            priority = "low"
            action = "Attempt advanced problems to deepen mastery"

        recommendations.append({
            "topic": topic,
            "score": score,
            "priority": priority,
            "action": action
        })

    return sorted(
        recommendations,
        key=lambda x: (
            {"high": 0, "medium": 1, "low": 2}[x["priority"]]
        )
    )
