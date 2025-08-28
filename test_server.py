#!/usr/bin/env python3
"""
Simple test server for image generation while Qwen model is downloading
"""

import os
import json
import base64
import hashlib
from datetime import datetime
from io import BytesIO
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image, ImageDraw, ImageFont
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Configuration
IMAGES_DIR = "images"

def ensure_images_dir():
    """Ensure images directory exists"""
    if not os.path.exists(IMAGES_DIR):
        os.makedirs(IMAGES_DIR)

def create_test_image(prompt, page_number, character_stage=None):
    """Create a test image with the prompt text and character stage info"""
    # Create a colorful image
    width, height = 800, 600

    # Choose colors based on character stage for consistency
    stage_colors = {
        'seed': ('#8B4513', '#F4A460'),           # Brown tones for seed
        'sprout': ('#90EE90', '#228B22'),         # Light to dark green for sprout
        'sapling': ('#32CD32', '#006400'),        # Lime to dark green for sapling
        'young_tree': ('#228B22', '#8B4513'),     # Forest green with brown
        'mature_tree': ('#006400', '#8B4513'),    # Dark green with brown
        'ancient_giant': ('#2F4F4F', '#8B4513'),  # Dark slate with brown
    }

    # Get colors based on character stage, fallback to page-based colors
    if character_stage and character_stage in stage_colors:
        bg_color, text_color = stage_colors[character_stage]
    else:
        colors = [
            ('#FFE4E1', '#8B4513'),  # Misty rose with saddle brown
            ('#E0F6FF', '#4682B4'),  # Light cyan with steel blue
            ('#F0FFF0', '#228B22'),  # Honeydew with forest green
            ('#FFF8DC', '#DAA520'),  # Cornsilk with goldenrod
            ('#E6E6FA', '#9370DB'),  # Lavender with medium purple
        ]
        bg_color, text_color = colors[page_number % len(colors)]
    
    # Create image
    image = Image.new('RGB', (width, height), bg_color)
    draw = ImageDraw.Draw(image)
    
    # Try to use a nice font, fall back to default if not available
    try:
        font_size = 24
        font = ImageFont.truetype("/System/Library/Fonts/Arial.ttf", font_size)
        title_font = ImageFont.truetype("/System/Library/Fonts/Arial.ttf", 32)
    except:
        font = ImageFont.load_default()
        title_font = ImageFont.load_default()
    
    # Draw title with character stage
    stage_display = character_stage.replace('_', ' ').title() if character_stage else "Unknown Stage"
    title = f"Page {page_number}: Merry the Sequoia"
    subtitle = f"Character Stage: {stage_display}"

    title_bbox = draw.textbbox((0, 0), title, font=title_font)
    title_width = title_bbox[2] - title_bbox[0]
    title_x = (width - title_width) // 2
    draw.text((title_x, 30), title, fill=text_color, font=title_font)

    subtitle_bbox = draw.textbbox((0, 0), subtitle, font=font)
    subtitle_width = subtitle_bbox[2] - subtitle_bbox[0]
    subtitle_x = (width - subtitle_width) // 2
    draw.text((subtitle_x, 70), subtitle, fill=text_color, font=font)
    
    # Create a simple visual representation instead of text
    # Draw a simple tree illustration based on character stage
    if character_stage == 'seed':
        # Draw a small seed
        draw.ellipse([width//2-10, height//2-5, width//2+10, height//2+5], fill='#8B4513', outline='#654321')
        draw.text((width//2-50, height//2+20), "🌰 Merry as a Seed", fill=text_color, font=font)
    elif character_stage == 'sprout':
        # Draw a small sprout
        draw.rectangle([width//2-2, height//2-10, width//2+2, height//2+10], fill='#90EE90')
        draw.ellipse([width//2-5, height//2-15, width//2+5, height//2-10], fill='#32CD32')
        draw.text((width//2-60, height//2+30), "🌱 Merry as a Sprout", fill=text_color, font=font)
    elif character_stage == 'sapling':
        # Draw a small tree
        draw.rectangle([width//2-3, height//2-20, width//2+3, height//2+20], fill='#8B4513')
        draw.ellipse([width//2-15, height//2-30, width//2+15, height//2-10], fill='#228B22')
        draw.text((width//2-70, height//2+40), "🌿 Merry as a Sapling", fill=text_color, font=font)
    elif character_stage == 'young_tree':
        # Draw a medium tree
        draw.rectangle([width//2-5, height//2-40, width//2+5, height//2+30], fill='#8B4513')
        draw.ellipse([width//2-25, height//2-60, width//2+25, height//2-20], fill='#228B22')
        draw.text((width//2-80, height//2+50), "🌳 Merry as a Young Tree", fill=text_color, font=font)
    elif character_stage == 'mature_tree':
        # Draw a large tree
        draw.rectangle([width//2-8, height//2-60, width//2+8, height//2+40], fill='#8B4513')
        draw.ellipse([width//2-40, height//2-90, width//2+40, height//2-30], fill='#006400')
        draw.text((width//2-90, height//2+60), "🌲 Merry as a Mature Tree", fill=text_color, font=font)
    else:  # ancient_giant
        # Draw a massive tree
        draw.rectangle([width//2-12, height//2-80, width//2+12, height//2+50], fill='#8B4513')
        draw.ellipse([width//2-60, height//2-120, width//2+60, height//2-40], fill='#2F4F4F')
        draw.text((width//2-100, height//2+70), "🌲 Merry the Ancient Giant", fill=text_color, font=font)

    # Add a simple story hint instead of full text
    story_hint = "Page " + str(page_number) + " of Merry's Journey"
    hint_bbox = draw.textbbox((0, 0), story_hint, font=font)
    hint_width = hint_bbox[2] - hint_bbox[0]
    hint_x = (width - hint_width) // 2
    draw.text((hint_x, height - 50), story_hint, fill=text_color, font=font)
    
    # Add decorative elements
    draw.rectangle([50, height-100, width-50, height-50], outline=text_color, width=3)
    draw.text((60, height-90), f"Generated with Test Server", fill=text_color, font=font)
    draw.text((60, height-65), f"Timestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", fill=text_color, font=font)
    
    return image

def save_image_locally(image, page_number, prompt_hash, character_stage=None):
    """Save generated image locally with character stage info"""
    ensure_images_dir()

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    stage_suffix = f"_{character_stage}" if character_stage else ""
    filename = f"test_merry_page_{page_number:02d}{stage_suffix}_{timestamp}_{prompt_hash[:8]}.png"
    filepath = os.path.join(IMAGES_DIR, filename)

    image.save(filepath, "PNG", optimize=True)
    logger.info(f"Saved test image: {filepath} (Character stage: {character_stage})")

    return filepath

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': True,
        'service': 'test-server'
    })

@app.route('/generate', methods=['POST'])
def generate_image():
    """Generate test image endpoint with consistency support"""
    try:
        data = request.get_json()
        prompt = data.get('prompt', '')
        page_number = data.get('page_number', 1)
        character_stage = data.get('character_stage', None)
        consistency_seed = data.get('consistency_seed', 42)
        style_reference = data.get('style_reference', None)

        if not prompt:
            return jsonify({'error': 'No prompt provided'}), 400

        logger.info(f"Generating test image for page {page_number}")
        logger.info(f"Character stage: {character_stage}")
        logger.info(f"Style reference: {style_reference}")

        # Create test image with character stage
        image = create_test_image(prompt, page_number, character_stage)

        # Create hash of prompt for filename (include character stage)
        prompt_with_stage = f"{prompt}_{character_stage}" if character_stage else prompt
        prompt_hash = hashlib.md5(prompt_with_stage.encode()).hexdigest()

        # Save locally
        filepath = save_image_locally(image, page_number, prompt_hash, character_stage)

        # Convert to base64 for web display
        buffer = BytesIO()
        image.save(buffer, format='PNG')
        img_base64 = base64.b64encode(buffer.getvalue()).decode()

        return jsonify({
            'success': True,
            'image_data': f"data:image/png;base64,{img_base64}",
            'local_path': filepath,
            'service': 'test-server-consistent',
            'character_stage': character_stage,
            'consistency_seed': consistency_seed
        })

    except Exception as e:
        logger.error(f"Test generation failed: {e}")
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
        
        images.sort(key=lambda x: x['created'], reverse=True)
        
        return jsonify({
            'images': images,
            'total': len(images)
        })
        
    except Exception as e:
        logger.error(f"Failed to list images: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    logger.info("Starting Test Image Generation Server...")
    logger.info("This server creates test images while Qwen model downloads")
    app.run(host='127.0.0.1', port=5000, debug=False)
