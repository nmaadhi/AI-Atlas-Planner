import joblib
import os
import numpy as np
import pandas as pd
from transformers import pipeline

# Load data for reference
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_DIR = os.path.join(BASE_DIR, "datasets")
MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "models")

places_df = pd.read_csv(os.path.join(DATA_DIR, "places.csv"))

# Global model variables
MODELS = {}

def load_models():
    """Loads all serialized models into memory."""
    try:
        MODELS['collab'] = joblib.load(os.path.join(MODELS_DIR, "collab_svd.pkl"))
        MODELS['content'] = joblib.load(os.path.join(MODELS_DIR, "content_tfidf.pkl"))
        MODELS['kmeans'] = joblib.load(os.path.join(MODELS_DIR, "kmeans_places.pkl"))
        MODELS['rf_cost'] = joblib.load(os.path.join(MODELS_DIR, "rf_cost_predictor.pkl"))
        MODELS['bert'] = joblib.load(os.path.join(MODELS_DIR, "bert_embeddings.pkl"))
        MODELS['transfer'] = joblib.load(os.path.join(MODELS_DIR, "transfer_dt.pkl"))
        MODELS['season'] = joblib.load(os.path.join(MODELS_DIR, "season_dt.pkl"))
        
        # Sentiment analyzer (using pretrained)
        MODELS['sentiment'] = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")
        print("All models loaded successfully.")
    except Exception as e:
        print(f"Error loading models: {e}")

def get_recommendations(user_id: str = None, preferences: dict = None):
    """Hybrid recommendation logic."""
    # 1. Content-Based recommendations
    tfidf, matrix, place_ids = MODELS['content']
    # Create query vector from preferences (e.g., style + group)
    if preferences:
        query = f"{preferences.get('style', '')} {preferences.get('season', '')}"
        query_vec = tfidf.transform([query])
        scores = (matrix * query_vec.T).toarray().flatten()
        content_indices = np.argsort(scores)[-10:][::-1]
        content_recs = [place_ids[i] for i in content_indices]
    else:
        content_recs = []

    # 2. Collaborative filtering (if user exists)
    collab_recs = []
    if user_id and 'collab' in MODELS:
        data = MODELS['collab']
        # For simplicity, if user exists in matrix, use dot product
        if user_id in data['user_item_matrix'].index:
            user_vec = data['svd'].transform(data['user_item_matrix'].loc[[user_id]])
            scores = np.dot(user_vec, data['item_features'].T).flatten()
            collab_indices = np.argsort(scores)[-10:][::-1]
            collab_recs = [data['item_list'][i] for i in collab_indices]
    
    # Merge and return unique place IDs
    return list(set(content_recs + collab_recs))[:10]

def semantic_search(query: str):
    """BERT-based semantic search."""
    from sentence_transformers import SentenceTransformer
    model = SentenceTransformer('all-MiniLM-L6-v2')
    embeddings, place_ids = MODELS['bert']
    query_emb = model.encode([query])
    # Simple dot product for similarity
    scores = np.dot(query_emb, embeddings.T).flatten()
    top_indices = np.argsort(scores)[-5:][::-1]
    return [place_ids[i] for i in top_indices]
