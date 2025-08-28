#!/usr/bin/env python3
"""
Image Generation Server using Qwen-Image-Edit
Provides local image generation with automatic saving
"""

import os
import sys
import json
import base64
import hashlib
from datetime import datetime
from io import BytesIO
from flask import Flask, request, jsonify
from flask_cors import CORS
import torch
from PIL import Image
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Global variables for model
pipeline = None
device = None

# Configuration
IMAGES_DIR = "images"
MAX_IMAGES = 50  # Limit to prevent disk space issues

def setup_device():
    """Setup the best available device for generation"""
    global device
    
    if torch.backends.mps.is_available():
        device = torch.device("mps")
        logger.info("Using Apple Silicon MPS backend")
    elif torch.cuda.is_available():
        device = torch.device("cuda")
        logger.info("Using CUDA backend")
    else:
        device = torch.device("cpu")
        logger.info("Using CPU backend (will be slow)")
    
    return device

def load_qwen_model():
    """Load the Qwen-Image-Edit model"""
    global pipeline
    
    try:
        logger.info("Loading Qwen-Image-Edit model...")
        from diffusers import QwenImageEditPipeline
        
        # Load the model
        pipeline = QwenImageEditPipeline.from_pretrained(
            "Qwen/Qwen-Image-Edit",
            torch_dtype=torch.bfloat16
        )

        # Move to device
        pipeline = pipeline.to(device)
        
        # Enable memory efficient attention if available
        if hasattr(pipeline, 'enable_attention_slicing'):
            pipeline.enable_attention_slicing()
        
        if hasattr(pipeline, 'enable_model_cpu_offload'):
            pipeline.enable_model_cpu_offload()
            
        logger.info("Qwen-Image-Edit model loaded successfully!")
        return True
        
    except Exception as e:
        logger.error(f"Failed to load Qwen-Image-Edit model: {e}")
        return False

def ensure_images_dir():
    """Ensure images directory exists"""
    if not os.path.exists(IMAGES_DIR):
        os.makedirs(IMAGES_DIR)

def clean_old_images():
    """Remove old images if we exceed the limit"""
    try:
        image_files = []
        for f in os.listdir(IMAGES_DIR):
            if f.endswith(('.png', '.jpg', '.jpeg')):
                filepath = os.path.join(IMAGES_DIR, f)
                image_files.append((filepath, os.path.getctime(filepath)))
        
        # Sort by creation time (oldest first)
        image_files.sort(key=lambda x: x[1])
        
        # Remove oldest files if we exceed the limit
        while len(image_files) >= MAX_IMAGES:
            oldest_file = image_files.pop(0)
            try:
                os.remove(oldest_file[0])
                logger.info(f"Removed old image: {oldest_file[0]}")
            except Exception as e:
                logger.warning(f"Failed to remove old image {oldest_file[0]}: {e}")
                
    except Exception as e:
        logger.warning(f"Failed to clean old images: {e}")

def save_image_locally(image, page_number, prompt_hash, character_stage=None):
    """Save generated image locally with proper naming including character stage"""
    ensure_images_dir()
    clean_old_images()

    # Create filename with timestamp, page info, and character stage
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    stage_suffix = f"_{character_stage}" if character_stage else ""
    filename = f"merry_page_{page_number:02d}{stage_suffix}_{timestamp}_{prompt_hash[:8]}.png"
    filepath = os.path.join(IMAGES_DIR, filename)

    # Save the image with metadata
    image.save(filepath, "PNG", optimize=True)
    logger.info(f"Saved image: {filepath} (Character stage: {character_stage})")

    return filepath

def generate_with_qwen(prompt, page_number, character_stage=None, consistency_seed=42):
    """Generate image using Qwen-Image-Edit with consistency parameters"""
    global pipeline

    if pipeline is None:
        raise Exception("Qwen model not loaded")

    try:
        logger.info(f"Generating image for page {page_number} with Qwen-Image-Edit...")
        logger.info(f"Character stage: {character_stage}")
        logger.info(f"Using consistency seed: {consistency_seed}")

        # For text-to-image generation, we need to create a blank image first
        # Qwen-Image-Edit is primarily an editing model, but can generate from blank
        blank_image = Image.new('RGB', (1024, 768), color='white')

        # Generate image with consistency parameters
        with torch.inference_mode():
            result = pipeline(
                image=blank_image,
                prompt=prompt,
                num_inference_steps=50,
                guidance_scale=7.5,
                generator=torch.manual_seed(consistency_seed),  # Use provided seed for consistency
                # Additional parameters for better consistency
                strength=0.8,  # How much to transform the blank image
                eta=0.0,       # Deterministic sampling
            )

        generated_image = result.images[0]

        # Create hash of prompt for filename (include character stage)
        prompt_with_stage = f"{prompt}_{character_stage}" if character_stage else prompt
        prompt_hash = hashlib.md5(prompt_with_stage.encode()).hexdigest()

        # Save locally with character stage info
        filepath = save_image_locally(generated_image, page_number, prompt_hash, character_stage)

        # Convert to base64 for web display
        buffer = BytesIO()
        generated_image.save(buffer, format='PNG')
        img_base64 = base64.b64encode(buffer.getvalue()).decode()

        return {
            'success': True,
            'image_data': f"data:image/png;base64,{img_base64}",
            'local_path': filepath,
            'service': 'qwen-image-edit',
            'character_stage': character_stage,
            'consistency_seed': consistency_seed
        }

    except Exception as e:
        logger.error(f"Qwen generation failed: {e}")
        raise e

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': pipeline is not None,
        'device': str(device) if device else None
    })

@app.route('/generate', methods=['POST'])
def generate_image():
    """Generate image endpoint with consistency support"""
    try:
        data = request.get_json()
        prompt = data.get('prompt', '')
        page_number = data.get('page_number', 1)
        character_stage = data.get('character_stage', None)
        consistency_seed = data.get('consistency_seed', 42)
        style_reference = data.get('style_reference', None)

        if not prompt:
            return jsonify({'error': 'No prompt provided'}), 400

        logger.info(f"Generating image for page {page_number}")
        logger.info(f"Character stage: {character_stage}")
        logger.info(f"Style reference: {style_reference}")
        logger.info(f"Prompt: {prompt[:200]}...")

        # Generate with Qwen using consistency parameters
        result = generate_with_qwen(prompt, page_number, character_stage, consistency_seed)

        return jsonify(result)

    except Exception as e:
        logger.error(f"Generation failed: {e}")
        return jsonify({
            'error': str(e),
            'success': False
        }), 500

@app.route('/images', methods=['GET'])
def list_images():
    """List all saved images"""
    try:
        ensure_images_dir()
        images = []
        
        for filename in os.listdir(IMAGES_DIR):
            if filename.endswith(('.png', '.jpg', '.jpeg')):
                filepath = os.path.join(IMAGES_DIR, filename)
                stat = os.stat(filepath)
                images.append({
                    'filename': filename,
                    'path': filepath,
                    'size': stat.st_size,
                    'created': datetime.fromtimestamp(stat.st_ctime).isoformat()
                })
        
        # Sort by creation time (newest first)
        images.sort(key=lambda x: x['created'], reverse=True)
        
        return jsonify({
            'images': images,
            'total': len(images)
        })
        
    except Exception as e:
        logger.error(f"Failed to list images: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    logger.info("Starting Qwen Image Generation Server...")
    
    # Setup device
    setup_device()
    
    # Load model
    if load_qwen_model():
        logger.info("Server ready!")
        app.run(host='127.0.0.1', port=5000, debug=False)
    else:
        logger.error("Failed to start server - model loading failed")
        sys.exit(1)
