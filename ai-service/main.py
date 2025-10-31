from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import tensorflow as tf
from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, preprocess_input, decode_predictions
from tensorflow.keras.preprocessing import image
import numpy as np
import shutil, os

app = FastAPI(title="CivicLens AI Classifier")

# Enable CORS for React + Node backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load pretrained model once
print("🔄 Loading MobileNetV2 model...")
model = MobileNetV2(weights="imagenet")
print("✅ Model loaded successfully!")

# Map ImageNet labels to civic issue categories
CIVIC_CLASSES = {
    "Garbage": ["trash", "garbage", "dump", "litter", "plastic", "waste", "bag", "can", "container", "refuse"],
    "Pothole": ["hole", "pothole", "crater", "road", "asphalt", "pavement", "street"],
    "Pollution": ["smoke", "fog", "chimney", "exhaust", "factory", "car", "gas", "smog"],
    "Streetlight": ["lamp", "light", "bulb", "lantern", "streetlight", "pole", "lighting"]
}



@app.post("/classify")
async def classify_image(file: UploadFile = File(...)):
    # Save uploaded image
    os.makedirs("uploads", exist_ok=True)
    file_path = f"uploads/{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Load and preprocess image
    img = image.load_img(file_path, target_size=(224, 224))
    img_array = image.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0)
    img_array = preprocess_input(img_array)

    # Run prediction
    preds = model.predict(img_array)
    decoded = decode_predictions(preds, top=5)[0]

    # Try to match to a civic issue category
    result = "Unknown"
    confidence = 0.0
    for civic, keywords in CIVIC_CLASSES.items():
        for (_, label, prob) in decoded:
            if any(k in label.lower() for k in keywords):
                result = civic
                confidence = float(prob)
                break
        if result != "Unknown":
            break

    return {
        "category": result,
        "confidence": f"{confidence * 100:.2f}%",
        "top_predictions": [f"{label} ({prob:.2f})" for (_, label, prob) in decoded]
    }
