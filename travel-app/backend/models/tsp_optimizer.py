from python_tsp.heuristics import solve_tsp_local_search
import numpy as np

def optimize_route(places):
    """
    Given a list of places (dictionaries with lat/lng),
    returns the optimal order of places using TSP nearest neighbor / local search.
    """
    n = len(places)
    if n <= 1:
        return places

    # Calculate distance matrix (simple Euclidean distance approximation for brevity)
    distance_matrix = np.zeros((n, n))
    for i in range(n):
        for j in range(n):
            if i != j:
                # Euclidean distance between lat/lng pairs
                dist = np.sqrt((places[i]['lat'] - places[j]['lat'])**2 + (places[i]['lng'] - places[j]['lng'])**2)
                distance_matrix[i][j] = dist

    # Solve TSP
    permutation, distance = solve_tsp_local_search(distance_matrix)
    
    # Reorder places
    optimized_places = [places[i] for i in permutation]
    return optimized_places
