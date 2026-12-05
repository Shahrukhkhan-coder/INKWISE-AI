from fastapi import FastAPI
from fastapi.responses import JSONResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from schema.user_input import User_data_emnist
from model.predict import predict_emnist, emnist_model
from schema.predict_response import Prediction_response
from fastapi.staticfiles import StaticFiles


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve style.css and script.js as static assets
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get('/')
def serve_frontend():
    return FileResponse("static/index.html")

@app.get('/health')
def health_check():
    return {
        'Status':'OK',
        'model_loaded': emnist_model is not None
    }

@app.post('/Predict_emnist', response_model=Prediction_response)
def Predict_Emnist_Character(data: User_data_emnist):

    required_data = data.model_dump()
    try:
        prediction = predict_emnist(required_data)
        return JSONResponse(status_code=200, content=prediction)
    except Exception as e:
        return JSONResponse(status_code=500, content=str(e))
