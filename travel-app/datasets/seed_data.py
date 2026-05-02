import pandas as pd
import numpy as np
import random
import os

# Set random seed for reproducibility
np.random.seed(42)
random.seed(42)

# --- 1. Places Data ---
# Hardcoded 100+ Indian Places (will be truncated to exactly 100)
places_list = [
    # Uttar Pradesh
    ("Agra", "Agra", "Uttar Pradesh", "heritage", 27.1767, 78.0081, "Winter", 2, 4.8),
    ("Varanasi", "Varanasi", "Uttar Pradesh", "religious", 25.3176, 82.9739, "Winter", 3, 4.6),
    ("Mathura", "Mathura", "Uttar Pradesh", "religious", 27.4924, 77.6737, "Winter", 2, 4.3),
    ("Vrindavan", "Vrindavan", "Uttar Pradesh", "religious", 27.5650, 77.6593, "Winter", 2, 4.4),
    ("Ayodhya", "Ayodhya", "Uttar Pradesh", "religious", 26.7922, 82.1998, "Winter", 2, 4.5),
    ("Prayagraj", "Prayagraj", "Uttar Pradesh", "religious", 25.4358, 81.8463, "Winter", 2, 4.2),
    ("Lucknow", "Lucknow", "Uttar Pradesh", "heritage", 26.8467, 80.9462, "Winter", 2, 4.3),
    
    # Rajasthan
    ("Jaipur", "Jaipur", "Rajasthan", "heritage", 26.9124, 75.7873, "Winter", 3, 4.7),
    ("Udaipur", "Udaipur", "Rajasthan", "heritage", 24.5854, 73.7125, "Winter", 3, 4.8),
    ("Jaisalmer", "Jaisalmer", "Rajasthan", "heritage", 26.9157, 70.9083, "Winter", 3, 4.6),
    ("Jodhpur", "Jodhpur", "Rajasthan", "heritage", 26.2389, 73.0243, "Winter", 2, 4.5),
    ("Pushkar", "Pushkar", "Rajasthan", "religious", 26.4883, 74.5513, "Winter", 2, 4.3),
    ("Mount Abu", "Mount Abu", "Rajasthan", "nature", 24.5926, 72.7156, "Summer", 2, 4.2),
    ("Bikaner", "Bikaner", "Rajasthan", "heritage", 28.0229, 73.3119, "Winter", 2, 4.1),
    ("Ranthambore", "Sawai Madhopur", "Rajasthan", "nature", 26.0173, 76.3501, "Winter", 2, 4.5),
    
    # Maharashtra
    ("Mumbai", "Mumbai", "Maharashtra", "heritage", 19.0760, 72.8777, "Winter", 3, 4.5),
    ("Pune", "Pune", "Maharashtra", "heritage", 18.5204, 73.8567, "Winter", 2, 4.2),
    ("Lonavala", "Lonavala", "Maharashtra", "nature", 18.7481, 73.4072, "Monsoon", 2, 4.3),
    ("Mahabaleshwar", "Mahabaleshwar", "Maharashtra", "nature", 17.9307, 73.6477, "Summer", 2, 4.4),
    ("Panchgani", "Panchgani", "Maharashtra", "nature", 17.9237, 73.8054, "Summer", 2, 4.1),
    ("Aurangabad", "Aurangabad", "Maharashtra", "heritage", 19.8762, 75.3433, "Winter", 2, 4.2),
    ("Ajanta", "Aurangabad", "Maharashtra", "heritage", 20.5519, 75.7033, "Winter", 1, 4.8),
    ("Ellora", "Aurangabad", "Maharashtra", "heritage", 20.0258, 75.1780, "Winter", 1, 4.8),
    ("Nashik", "Nashik", "Maharashtra", "religious", 20.0110, 73.7903, "Winter", 2, 4.1),
    ("Shirdi", "Shirdi", "Maharashtra", "religious", 19.7645, 74.4762, "Winter", 1, 4.5),
    
    # Goa
    ("North Goa", "Goa", "Goa", "beach", 15.5937, 73.7431, "Winter", 4, 4.7),
    ("South Goa", "Goa", "Goa", "beach", 15.2736, 73.9680, "Winter", 4, 4.6),
    ("Panaji", "Panaji", "Goa", "heritage", 15.4909, 73.8278, "Winter", 2, 4.3),
    
    # Kerala
    ("Kochi", "Kochi", "Kerala", "heritage", 9.9312, 76.2673, "Winter", 2, 4.5),
    ("Munnar", "Munnar", "Kerala", "nature", 10.0889, 77.0595, "Winter", 3, 4.8),
    ("Alleppey", "Alleppey", "Kerala", "nature", 9.4981, 76.3388, "Winter", 2, 4.7),
    ("Wayanad", "Wayanad", "Kerala", "nature", 11.6854, 76.1320, "Winter", 3, 4.6),
    ("Kovalam", "Thiruvananthapuram", "Kerala", "beach", 8.4004, 76.9787, "Winter", 2, 4.4),
    ("Varkala", "Thiruvananthapuram", "Kerala", "beach", 8.7363, 76.7163, "Winter", 2, 4.5),
    
    # Uttarakhand
    ("Rishikesh", "Rishikesh", "Uttarakhand", "adventure", 30.0869, 78.2676, "Summer", 3, 4.6),
    ("Haridwar", "Haridwar", "Uttarakhand", "religious", 29.9457, 78.1642, "Winter", 2, 4.4),
    ("Nainital", "Nainital", "Uttarakhand", "nature", 29.3919, 79.4542, "Summer", 2, 4.5),
    ("Mussoorie", "Mussoorie", "Uttarakhand", "nature", 30.4598, 78.0664, "Summer", 2, 4.4),
    ("Auli", "Auli", "Uttarakhand", "adventure", 30.5335, 79.5739, "Winter", 3, 4.7),
    ("Kedarnath", "Kedarnath", "Uttarakhand", "religious", 30.7346, 79.0669, "Summer", 2, 4.8),
    ("Badrinath", "Badrinath", "Uttarakhand", "religious", 30.7433, 79.4938, "Summer", 2, 4.8),
    ("Valley of Flowers", "Chamoli", "Uttarakhand", "nature", 30.7280, 79.6053, "Summer", 2, 4.9),
    ("Jim Corbett", "Ramnagar", "Uttarakhand", "nature", 29.5300, 78.7747, "Winter", 2, 4.6),
    
    # Himachal Pradesh
    ("Shimla", "Shimla", "Himachal Pradesh", "nature", 31.1048, 77.1734, "Summer", 3, 4.5),
    ("Manali", "Manali", "Himachal Pradesh", "adventure", 32.2396, 77.1887, "Summer", 4, 4.6),
    ("Dharamshala", "Dharamshala", "Himachal Pradesh", "nature", 32.2190, 76.3234, "Summer", 3, 4.4),
    ("Spiti Valley", "Kaza", "Himachal Pradesh", "adventure", 32.2461, 78.0349, "Summer", 5, 4.8),
    ("Kasol", "Kasol", "Himachal Pradesh", "adventure", 32.0098, 77.3150, "Summer", 3, 4.3),
    ("Dalhousie", "Dalhousie", "Himachal Pradesh", "nature", 32.5387, 75.9710, "Summer", 2, 4.4),
    
    # Ladakh & J&K
    ("Leh", "Leh", "Ladakh", "adventure", 34.1526, 77.5771, "Summer", 5, 4.8),
    ("Pangong Tso", "Leh", "Ladakh", "nature", 33.7595, 78.6674, "Summer", 1, 4.9),
    ("Srinagar", "Srinagar", "Jammu and Kashmir", "nature", 34.0837, 74.7973, "Summer", 4, 4.6),
    ("Gulmarg", "Gulmarg", "Jammu and Kashmir", "adventure", 34.0484, 74.3805, "Winter", 3, 4.7),
    ("Pahalgam", "Pahalgam", "Jammu and Kashmir", "nature", 34.0161, 75.3150, "Summer", 2, 4.5),
    ("Sonamarg", "Sonamarg", "Jammu and Kashmir", "nature", 34.3015, 75.2973, "Summer", 2, 4.5),
    
    # West Bengal & Sikkim
    ("Darjeeling", "Darjeeling", "West Bengal", "nature", 27.0410, 88.2663, "Summer", 3, 4.6),
    ("Kolkata", "Kolkata", "West Bengal", "heritage", 22.5726, 88.3639, "Winter", 3, 4.4),
    ("Sunderbans", "Gosaba", "West Bengal", "nature", 21.9497, 89.1833, "Winter", 2, 4.5),
    ("Gangtok", "Gangtok", "Sikkim", "nature", 27.3314, 88.6138, "Summer", 3, 4.6),
    ("Pelling", "Pelling", "Sikkim", "nature", 27.3060, 88.2435, "Summer", 2, 4.5),
    
    # Northeast
    ("Shillong", "Shillong", "Meghalaya", "nature", 25.5788, 91.8933, "Summer", 3, 4.4),
    ("Cherrapunji", "Cherrapunji", "Meghalaya", "nature", 25.2702, 91.7323, "Summer", 2, 4.5),
    ("Tawang", "Tawang", "Arunachal Pradesh", "nature", 27.5878, 91.8631, "Summer", 3, 4.6),
    ("Kaziranga", "Kaziranga", "Assam", "nature", 26.5775, 93.1711, "Winter", 2, 4.7),
    ("Guwahati", "Guwahati", "Assam", "religious", 26.1445, 91.7362, "Winter", 2, 4.2),
    
    # Karnataka
    ("Mysore", "Mysore", "Karnataka", "heritage", 12.2958, 76.6394, "Winter", 2, 4.5),
    ("Hampi", "Hampi", "Karnataka", "heritage", 15.3350, 76.4600, "Winter", 2, 4.8),
    ("Coorg", "Madikeri", "Karnataka", "nature", 12.3375, 75.8069, "Winter", 3, 4.6),
    ("Gokarna", "Gokarna", "Karnataka", "beach", 14.5398, 74.3142, "Winter", 3, 4.5),
    ("Chikmagalur", "Chikmagalur", "Karnataka", "nature", 13.3161, 75.7720, "Winter", 2, 4.4),
    ("Bangalore", "Bangalore", "Karnataka", "heritage", 12.9716, 77.5946, "Winter", 3, 4.3),
    
    # Tamil Nadu
    ("Ooty", "Ooty", "Tamil Nadu", "nature", 11.4102, 76.6950, "Summer", 3, 4.4),
    ("Kodaikanal", "Kodaikanal", "Tamil Nadu", "nature", 10.2381, 77.4892, "Summer", 3, 4.5),
    ("Chennai", "Chennai", "Tamil Nadu", "heritage", 13.0827, 80.2707, "Winter", 2, 4.1),
    ("Mahabalipuram", "Mahabalipuram", "Tamil Nadu", "heritage", 12.6208, 80.1945, "Winter", 1, 4.4),
    ("Madurai", "Madurai", "Tamil Nadu", "religious", 9.9252, 78.1198, "Winter", 2, 4.5),
    ("Rameswaram", "Rameswaram", "Tamil Nadu", "religious", 9.2876, 79.3129, "Winter", 2, 4.6),
    ("Kanyakumari", "Kanyakumari", "Tamil Nadu", "nature", 8.0883, 77.5385, "Winter", 1, 4.5),
    
    # Andhra & Telangana
    ("Tirupati", "Tirupati", "Andhra Pradesh", "religious", 13.6288, 79.4192, "Winter", 2, 4.7),
    ("Visakhapatnam", "Visakhapatnam", "Andhra Pradesh", "beach", 17.6868, 83.2185, "Winter", 3, 4.3),
    ("Hyderabad", "Hyderabad", "Telangana", "heritage", 17.3850, 78.4867, "Winter", 3, 4.4),
    
    # Madhya Pradesh
    ("Khajuraho", "Khajuraho", "Madhya Pradesh", "heritage", 24.8318, 79.9199, "Winter", 2, 4.6),
    ("Gwalior", "Gwalior", "Madhya Pradesh", "heritage", 26.2183, 78.1828, "Winter", 2, 4.3),
    ("Orchha", "Orchha", "Madhya Pradesh", "heritage", 25.3524, 78.6416, "Winter", 2, 4.5),
    ("Bhopal", "Bhopal", "Madhya Pradesh", "heritage", 23.2599, 77.4126, "Winter", 2, 4.2),
    ("Indore", "Indore", "Madhya Pradesh", "heritage", 22.7196, 75.8577, "Winter", 2, 4.3),
    ("Ujjain", "Ujjain", "Madhya Pradesh", "religious", 23.1765, 75.7885, "Winter", 1, 4.5),
    ("Sanchi", "Sanchi", "Madhya Pradesh", "religious", 23.4870, 77.7397, "Winter", 1, 4.4),
    ("Bandhavgarh", "Umaria", "Madhya Pradesh", "nature", 23.7225, 81.0238, "Winter", 3, 4.7),
    ("Kanha", "Mandla", "Madhya Pradesh", "nature", 22.3345, 80.6115, "Winter", 3, 4.6),
    ("Pench", "Seoni", "Madhya Pradesh", "nature", 21.6425, 79.5603, "Winter", 2, 4.5),
    
    # Gujarat
    ("Ahmedabad", "Ahmedabad", "Gujarat", "heritage", 23.0225, 72.5714, "Winter", 2, 4.2),
    ("Kutch", "Bhuj", "Gujarat", "nature", 23.7337, 69.8597, "Winter", 3, 4.6),
    ("Gir", "Talala", "Gujarat", "nature", 21.1158, 70.8242, "Winter", 2, 4.5),
    ("Somnath", "Veraval", "Gujarat", "religious", 20.8880, 70.4012, "Winter", 1, 4.7),
    ("Dwarka", "Dwarka", "Gujarat", "religious", 22.2442, 68.9685, "Winter", 2, 4.6),
    ("Statue of Unity", "Kevadia", "Gujarat", "heritage", 21.8380, 73.7191, "Winter", 1, 4.5),
    
    # Punjab & Haryana
    ("Amritsar", "Amritsar", "Punjab", "religious", 31.6340, 74.8723, "Winter", 2, 4.8),
    ("Chandigarh", "Chandigarh", "Chandigarh", "heritage", 30.7333, 76.7794, "Winter", 2, 4.3),
    
    # Others
    ("Puri", "Puri", "Odisha", "religious", 19.8135, 85.8312, "Winter", 2, 4.5),
    ("Konark", "Konark", "Odisha", "heritage", 19.8876, 86.0945, "Winter", 1, 4.6),
    ("Bhubaneswar", "Bhubaneswar", "Odisha", "heritage", 20.2961, 85.8245, "Winter", 2, 4.3),
    ("Port Blair", "Port Blair", "Andaman", "beach", 11.6234, 92.7265, "Winter", 3, 4.4),
    ("Havelock", "Havelock", "Andaman", "beach", 11.9761, 92.9876, "Winter", 4, 4.8),
    ("Neil Island", "Neil Island", "Andaman", "beach", 11.8335, 93.0450, "Winter", 2, 4.6),
    ("Pondicherry", "Pondicherry", "Puducherry", "beach", 11.9416, 79.8083, "Winter", 3, 4.5),
    
    # Fill remaining to make exactly 100
    ("Matheran", "Matheran", "Maharashtra", "nature", 18.9868, 73.2678, "Monsoon", 2, 4.2),
    ("Alibaug", "Alibaug", "Maharashtra", "beach", 18.6414, 72.8722, "Winter", 2, 4.0),
    ("Tarkarli", "Malvan", "Maharashtra", "beach", 16.0381, 73.4815, "Winter", 2, 4.3),
    ("Dandeli", "Dandeli", "Karnataka", "adventure", 15.2471, 74.6231, "Winter", 2, 4.2),
]

# Truncate to exactly 100 places
places_list = places_list[:100]
print(f"Generating data for {len(places_list)} places...")

# Create DataFrame
places_df = pd.DataFrame(places_list, columns=["name", "city", "state", "category", "lat", "lng", "best_season", "avg_stay_days", "rating"])
places_df.insert(0, "id", ["P" + str(i+1).zfill(3) for i in range(len(places_df))])

# --- 2. Hotels Data ---
hotels = []
hotel_types = ["budget", "mid", "luxury"]
stars_map = {"budget": [1, 2, 3], "mid": [3, 4], "luxury": [4, 5]}
price_map = {"budget": (500, 2000), "mid": (2500, 6000), "luxury": (8000, 25000)}

for _, row in places_df.iterrows():
    num_hotels = random.randint(5, 12)
    for _ in range(num_hotels):
        htype = random.choices(hotel_types, weights=[0.4, 0.4, 0.2])[0]
        star = random.choice(stars_map[htype])
        price = random.randint(*price_map[htype])
        price = round(price, -2) # Round to nearest 100
        name = f"{row['name']} {random.choice(['Resort', 'Inn', 'Hotel', 'Stay', 'Retreat', 'Palace', 'Villa'])}"
        hotels.append([row['id'], name, star, price, htype])

hotels_df = pd.DataFrame(hotels, columns=["place_id", "name", "stars", "price_per_night", "type"])

# --- 3. Restaurants Data ---
restaurants = []
cuisines = ["North Indian", "South Indian", "Continental", "Chinese", "Local", "Multi-Cuisine"]
for _, row in places_df.iterrows():
    num_rests = random.randint(5, 10)
    for _ in range(num_rests):
        cuisine = random.choice(cuisines)
        cost = random.randint(200, 1500)
        cost = round(cost, -1)
        rating = round(random.uniform(3.0, 5.0), 1)
        name = f"{random.choice(['The Grand', 'Spice', 'Royal', 'Authentic', 'Green', 'Golden'])} {random.choice(['Diner', 'Cafe', 'Restaurant', 'Bistro', 'Kitchen'])} {row['name']}"
        restaurants.append([row['id'], name, cuisine, cost, rating])

restaurants_df = pd.DataFrame(restaurants, columns=["place_id", "name", "cuisine", "avg_cost_per_person", "rating"])

# --- Transport Data (Flights, Trains, Buses) ---
unique_cities = places_df['city'].unique()
origins = ["Delhi", "Mumbai", "Bangalore", "Chennai", "Kolkata", "Hyderabad", "Ahmedabad"]

flights, trains, buses = [], [], []

for origin in origins:
    for dest in unique_cities:
        if origin != dest:
            # Flights
            if random.random() > 0.3: # 70% chance of flight
                airline = random.choice(["IndiGo", "Air India", "Vistara", "SpiceJet", "Akasa Air"])
                price = round(random.randint(3000, 12000), -2)
                dur = round(random.uniform(1.0, 4.0), 1)
                flights.append([origin, dest, airline, price, dur])
            
            # Trains
            if random.random() > 0.1: # 90% chance of train
                train_name = f"{origin}-{dest} Express"
                tclass = random.choice(["Sleeper", "3AC", "2AC", "1AC"])
                price = round(random.randint(300, 3000), -1)
                dur = round(random.uniform(4.0, 36.0), 1)
                trains.append([origin, dest, train_name, tclass, price, dur])
                
            # Buses
            if random.random() > 0.4: # 60% chance of bus
                price = round(random.randint(500, 2500), -1)
                dur = round(random.uniform(5.0, 24.0), 1)
                buses.append([origin, dest, price, dur])

flights_df = pd.DataFrame(flights, columns=["origin_city", "dest_city", "airline", "price", "duration_hrs"])
trains_df = pd.DataFrame(trains, columns=["origin_city", "dest_city", "train_name", "class", "price", "duration_hrs"])
buses_df = pd.DataFrame(buses, columns=["origin_city", "dest_city", "price", "duration_hrs"])

# --- 7. Itineraries Data ---
itineraries = []
activities = {
    "heritage": ["Fort Tour", "Museum Visit", "Palace Walk", "Historical Monument"],
    "adventure": ["Trekking", "River Rafting", "Paragliding", "Jeep Safari"],
    "nature": ["Jungle Safari", "Botanical Garden", "Lake Boating", "Viewpoint Hike"],
    "religious": ["Temple Visit", "Evening Aarti", "Pilgrimage Walk", "Ashram Tour"],
    "beach": ["Water Sports", "Sunbathing", "Sunset Cruise", "Beach Shacks"]
}

for _, row in places_df.iterrows():
    days = row['avg_stay_days']
    cat = row['category']
    for day in range(1, days + 1):
        act = random.choice(activities.get(cat, ["City Tour", "Local Shopping"]))
        cost = round(random.randint(100, 2000), -1)
        itineraries.append([row['id'], day, act, cat, cost])

itineraries_df = pd.DataFrame(itineraries, columns=["place_id", "day_number", "activity", "category", "cost_estimate"])

# --- Save to CSV ---
os.makedirs("datasets", exist_ok=True)
places_df.to_csv("datasets/places.csv", index=False)
hotels_df.to_csv("datasets/hotels.csv", index=False)
restaurants_df.to_csv("datasets/restaurants.csv", index=False)
flights_df.to_csv("datasets/flights.csv", index=False)
trains_df.to_csv("datasets/trains.csv", index=False)
buses_df.to_csv("datasets/buses.csv", index=False)
itineraries_df.to_csv("datasets/itineraries.csv", index=False)

print("Successfully generated all 7 dataset CSV files.")
