import pandas as pd
import numpy as np
import random
import os
import joblib
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.cluster import KMeans
from sklearn.ensemble import RandomForestRegressor
from sklearn.tree import DecisionTreeClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sentence_transformers import SentenceTransformer

print("Loading datasets...")
# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "backend", "models")
DATA_DIR = os.path.join(BASE_DIR, "datasets")
os.makedirs(MODELS_DIR, exist_ok=True)

places_df = pd.read_csv(os.path.join(DATA_DIR, "places.csv"))
hotels_df = pd.read_csv(os.path.join(DATA_DIR, "hotels.csv"))

# --- 1. Collaborative Filtering (Sklearn TruncatedSVD) ---
print("Training Collaborative Filtering (SVD)...")
# Generate synthetic user-place ratings
users = [f"U{str(i).zfill(4)}" for i in range(1, 501)] # Reduced user count for speed
ratings = []
for u in users:
    for p in random.sample(places_df['id'].tolist(), random.randint(3, 10)):
        base_rating = places_df[places_df['id'] == p]['rating'].values[0]
        user_rating = min(5.0, max(1.0, np.random.normal(base_rating, 0.7)))
        ratings.append([u, p, round(user_rating, 1)])

ratings_df = pd.DataFrame(ratings, columns=['user_id', 'place_id', 'rating'])

# Create User-Item Matrix
user_item_matrix = ratings_df.pivot(index='user_id', columns='place_id', values='rating').fillna(0)
item_list = user_item_matrix.columns.tolist()

# Fit SVD
svd = TruncatedSVD(n_components=12, random_state=42)
user_features = svd.fit_transform(user_item_matrix)
item_features = svd.components_.T

# Save the SVD components and metadata for reconstruction
joblib.dump({
    'svd': svd,
    'item_features': item_features,
    'item_list': item_list,
    'user_item_matrix': user_item_matrix
}, os.path.join(MODELS_DIR, "collab_svd.pkl"))


# --- 2. Content-Based Filter (TF-IDF) ---
print("Training Content-Based Filter (TF-IDF)...")
# Combine features for TF-IDF
places_df['content_tags'] = places_df['category'] + " " + places_df['best_season'] + " " + places_df['name'] + " " + places_df['state']
tfidf = TfidfVectorizer(stop_words='english')
tfidf_matrix = tfidf.fit_transform(places_df['content_tags'])
joblib.dump((tfidf, tfidf_matrix, places_df['id'].tolist()), os.path.join(MODELS_DIR, "content_tfidf.pkl"))


# --- 3. K-Means Clustering ---
print("Training K-Means Clustering...")
coords = places_df[['lat', 'lng']].copy()
scaler = StandardScaler()
coords_scaled = scaler.fit_transform(coords)

kmeans = KMeans(n_clusters=6, random_state=42, n_init=10)
places_df['cluster'] = kmeans.fit_predict(coords_scaled)
joblib.dump((kmeans, scaler, places_df[['id', 'cluster', 'lat', 'lng']]), os.path.join(MODELS_DIR, "kmeans_places.pkl"))


# --- 5. Random Forest Cost Predictor ---
print("Training RF Cost Predictor...")
# Synthesize training trips
# Features: num_members, num_days, hotel_stars, transport_cost, season (encoded)
seasons = ['Winter', 'Summer', 'Monsoon']
season_encoder = LabelEncoder()
season_encoder.fit(seasons)

trips = []
for _ in range(5000):
    members = random.randint(1, 10)
    days = random.randint(1, 15)
    stars = random.choice([2, 3, 4, 5])
    trans_cost = random.randint(500, 15000) * members
    season = random.choice(seasons)
    
    # Calculate synthetic realistic total cost
    hotel_cost_pn = {2: 1000, 3: 2500, 4: 5000, 5: 12000}[stars]
    hotel_total = hotel_cost_pn * days * ((members + 1) // 2)
    food_total = 800 * members * days
    act_total = 500 * members * days
    
    total_cost = trans_cost + hotel_total + food_total + act_total
    
    # Add noise
    total_cost = total_cost * np.random.normal(1.0, 0.1)
    
    trips.append([members, days, stars, trans_cost, season_encoder.transform([season])[0], total_cost])

trips_df = pd.DataFrame(trips, columns=['num_members', 'num_days', 'hotel_stars', 'transport_cost', 'season_encoded', 'total_cost'])
X_rf = trips_df.drop('total_cost', axis=1)
y_rf = trips_df['total_cost']

rf = RandomForestRegressor(n_estimators=50, random_state=42)
rf.fit(X_rf, y_rf)
joblib.dump((rf, season_encoder), os.path.join(MODELS_DIR, "rf_cost_predictor.pkl"))


# --- 6. BERT NLP Search ---
print("Training BERT NLP Search...")
model = SentenceTransformer('all-MiniLM-L6-v2')
descriptions = places_df['name'] + " is a " + places_df['category'] + " destination in " + places_df['state'] + ". Best visited in " + places_df['best_season'] + "."
embeddings = model.encode(descriptions.tolist())
joblib.dump((embeddings, places_df['id'].tolist()), os.path.join(MODELS_DIR, "bert_embeddings.pkl"))


# --- 7. Airport-to-hotel transfer classifier ---
print("Training Transfer Classifier...")
# Features: distance_km, is_metro (1/0), luggage_count, members
# Target: cab, auto, metro, bus
transfer_data = []
for _ in range(2000):
    dist = random.uniform(2.0, 40.0)
    is_metro = random.choice([1, 0])
    luggage = random.randint(0, 5)
    members = random.randint(1, 6)
    
    if members > 4 or luggage > 3:
        mode = "cab"
    elif dist > 15 and is_metro:
        mode = random.choice(["metro", "cab"])
    elif dist < 5 and luggage <= 1 and members <= 2:
        mode = "auto"
    elif dist > 20 and not is_metro:
        mode = random.choice(["bus", "cab"])
    else:
        mode = "cab"
        
    transfer_data.append([dist, is_metro, luggage, members, mode])

trans_df = pd.DataFrame(transfer_data, columns=['dist', 'is_metro', 'luggage', 'members', 'mode'])
X_trans = trans_df.drop('mode', axis=1)
y_trans = trans_df['mode']
dt_trans = DecisionTreeClassifier(max_depth=5)
dt_trans.fit(X_trans, y_trans)
joblib.dump(dt_trans, os.path.join(MODELS_DIR, "transfer_dt.pkl"))


# --- 9. Season Recommender ---
print("Training Season Recommender...")
# Simple DT mapping month (1-12) to best_season
month_data = []
for month in range(1, 13):
    if month in [11, 12, 1, 2, 3]:
        s = "Winter"
    elif month in [4, 5, 6]:
        s = "Summer"
    else:
        s = "Monsoon"
    
    # generate multiple samples per month for DT
    for _ in range(50):
        month_data.append([month, s])

month_df = pd.DataFrame(month_data, columns=['month', 'season'])
dt_season = DecisionTreeClassifier()
dt_season.fit(month_df[['month']], month_df['season'])
joblib.dump(dt_season, os.path.join(MODELS_DIR, "season_dt.pkl"))

print("All ML models generated and saved to backend/models successfully!")
