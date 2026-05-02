def route_trip_strategy(duration_days):
    """
    Trip duration logic router (Rule-based).
    < 1 week → single city deep-dive
    1–3 weeks → K-Means cluster (nearby region)
    2+ months (60+ days) → TSP all-India tour
    """
    if duration_days < 7:
        return "single_city"
    elif duration_days >= 60:
        return "all_india_tsp"
    else:
        return "cluster_region"
