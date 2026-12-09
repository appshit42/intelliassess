
from collections import defaultdict

def analyze_performance(results: list):
    """
    results: [{"topic": str, "score": float,
               "max_score": float}, ...]
    """
    topics = defaultdict(list)

    for item in results:
        maximum = float(item["max_score"])
        if maximum <= 0:
            continue

        percentage = (
            float(item["score"]) / maximum
        ) * 100

        topics[item["topic"]].append(percentage)

    report = {}

    for topic, scores in topics.items():
        average = round(sum(scores) / len(scores), 2)

        report[topic] = {
            "average": average,
            "attempts": len(scores),
            "status": (
                "strong" if average >= 75
                else "developing" if average >= 50
                else "needs_improvement"
            )
        }

    return report
