"""
Asset Forge - Python Generation Backend
Runs as a local HTTP server, called by the Electron app.
"""

import sys
import os
import json
import base64
import traceback
from pathlib import Path

from flask import Flask, request, jsonify
from flask_cors import CORS

from engine import GenerationEngine

app = Flask(__name__)
CORS(app)

engine = GenerationEngine()


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/plan", methods=["POST"])
def plan_assets():
    """Use Gemini to propose an asset list for a game description."""
    data = request.json
    api_key = data.get("apiKey")
    model = data.get("model", "gemini-2.5-pro")
    game_description = data.get("gameDescription", "")
    style_description = data.get("styleDescription", "")

    try:
        result = engine.plan_assets(api_key, model, game_description, style_description)
        return jsonify(result)
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.route("/generate", methods=["POST"])
def generate_asset():
    """Generate a single asset image."""
    data = request.json
    api_key = data.get("apiKey")
    model = data.get("model", "gemini-2.0-pro-preview-image-generation")
    asset = data.get("asset", {})
    style_config = data.get("styleConfig", {})
    output_dir = data.get("outputDir", "./output")
    batch_reference = data.get("batchReferenceImage")  # base64 of first asset in batch

    try:
        result = engine.generate_asset(api_key, model, asset, style_config, output_dir, batch_reference)
        return jsonify(result)
    except Exception as e:
        traceback.print_exc()
        return jsonify({"success": False, "assetId": asset.get("id", ""), "error": str(e)}), 500


@app.route("/generate-style-reference", methods=["POST"])
def generate_style_reference():
    """Generate a style reference sheet."""
    data = request.json
    api_key = data.get("apiKey")
    model = data.get("model", "gemini-2.0-pro-preview-image-generation")
    style_description = data.get("styleDescription", "")
    output_dir = data.get("outputDir", "./output")

    try:
        result = engine.generate_style_reference(api_key, model, style_description, output_dir)
        return jsonify(result)
    except Exception as e:
        traceback.print_exc()
        return jsonify({"success": False, "error": str(e)}), 500


if __name__ == "__main__":
    port = int(os.environ.get("ASSET_FORGE_PORT", 9821))
    print(f"[Assetify] Starting backend on port {port}")
    app.run(host="127.0.0.1", port=port, debug=False)
