"""
Asset Forge - Generation Engine
Handles Gemini API calls for image generation and asset planning.
"""

from __future__ import annotations

import os
import json
import base64
import time
import re
from pathlib import Path
from io import BytesIO
from typing import Optional

from google import genai
from google.genai import types
from PIL import Image


class GenerationEngine:
    """Core engine for AI asset generation."""

    def _get_client(self, api_key: str) -> genai.Client:
        """Create an authenticated Gemini client via Vertex AI."""
        return genai.Client(vertexai=True, api_key=api_key)

    def plan_assets(
        self, api_key: str, model: str, game_description: str, style_description: str
    ) -> dict:
        """Use Gemini text generation to propose an asset list."""
        client = self._get_client(api_key)

        # Use the text model passed from the frontend
        text_model = model

        prompt = f"""You are a game asset planner. Given a game description, propose a complete list of 2D image assets needed.

Game Description: {game_description}

Art Style: {style_description or "Not specified - propose an appropriate style"}

Return a JSON object with this exact structure:
{{
  "categories": [
    {{
      "name": "Category Name",
      "description": "What this category contains",
      "assets": [
        {{
          "name": "asset_name_snake_case",
          "subject": "Detailed description of what to generate",
          "width": 512,
          "height": 512,
          "backgroundType": "transparent",
          "priority": "high",
          "extraInstructions": "Any special notes"
        }}
      ]
    }}
  ]
}}

Guidelines:
- Use snake_case for asset names
- Common categories: Characters, UI, Backgrounds, Props, Items, VFX, Icons
- Sizes should be powers of 2 or common game resolutions (512, 768, 1024, 1920x1080)
- backgroundType: "transparent" for sprites/UI, "solid" for icons, "scene" for backgrounds
- priority: "high" for core gameplay assets, "medium" for polish, "low" for nice-to-have
- Be thorough but practical - include all assets a game would need
- EACH ASSET MUST BE A SINGLE IMAGE, NOT A SPRITE SHEET. One pose, one state, one view per asset.
- If a character needs multiple poses, create separate assets (e.g., hero_idle, hero_walk, hero_attack)
- If an animation needs multiple frames, create separate assets for each frame (e.g., coin_spin_1, coin_spin_2)
- Do NOT suggest sprite sheets, grids, or multi-frame images as a single asset
- For characters, include idle poses and portraits as separate assets
- For UI, include buttons, panels, icons, and frames
- Subject descriptions should describe a single image, not multiple frames or views

Return ONLY the JSON, no markdown formatting or explanation.
Keep the total number of assets under 40 to stay concise."""

        response = client.models.generate_content(
            model=text_model,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.7,
                max_output_tokens=16384,
            ),
        )

        # Parse JSON from response
        text = response.text.strip()
        # Remove markdown code fences if present
        if text.startswith("```"):
            text = re.sub(r"^```(?:json)?\n?", "", text)
            text = re.sub(r"\n?```$", "", text)

        # Try parsing as-is first
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            # Attempt to repair truncated JSON by closing open structures
            repaired = text
            # Count open/close braces and brackets
            open_braces = repaired.count("{") - repaired.count("}")
            open_brackets = repaired.count("[") - repaired.count("]")

            # Try to find the last complete asset entry and truncate there
            # Look for the last complete object (ends with })
            last_complete = repaired.rfind("}")
            if last_complete > 0:
                repaired = repaired[: last_complete + 1]
                # Recount
                open_braces = repaired.count("{") - repaired.count("}")
                open_brackets = repaired.count("[") - repaired.count("]")

            # Close remaining structures
            repaired += "]" * open_brackets
            repaired += "}" * open_braces

            try:
                return json.loads(repaired)
            except json.JSONDecodeError as e:
                raise ValueError(f"Failed to parse AI response as JSON: {e}\nRaw (last 200 chars): ...{text[-200:]}")

    def generate_asset(
        self,
        api_key: str,
        model: str,
        asset: dict,
        style_config: dict,
        output_dir: str,
        batch_reference: str = None,
    ) -> dict:
        """Generate a single asset image using Gemini."""
        client = self._get_client(api_key)

        # Build the prompt
        prompt = self._build_prompt(asset, style_config)

        # Build contents: include batch reference image if available
        contents = []
        if batch_reference:
            # Include the first image from this batch as a style/consistency reference
            ref_bytes = base64.b64decode(batch_reference)
            contents.append(
                types.Part.from_bytes(data=ref_bytes, mime_type="image/png")
            )
            contents.append(
                "Above is a reference image from the same asset group. "
                "Match its exact art style, color palette, line weight, and level of detail. "
                "Generate the following asset in the same visual style:\n\n" + prompt
            )
        else:
            contents.append(prompt)

        # Generate with retries
        max_retries = 3
        for attempt in range(max_retries):
            try:
                response = client.models.generate_content(
                    model=model,
                    contents=contents,
                    config=types.GenerateContentConfig(
                        response_modalities=["IMAGE", "TEXT"],
                        temperature=1.0,
                    ),
                )

                # Extract image from response
                image_bytes = self._extract_image(response)
                if not image_bytes:
                    if attempt < max_retries - 1:
                        time.sleep(5)
                        continue
                    return {
                        "success": False,
                        "assetId": asset["id"],
                        "error": "No image in response",
                    }

                # Process and save
                output_path = self._save_asset(
                    image_bytes, asset, output_dir
                )

                # Create preview (smaller base64 for UI)
                preview_b64 = self._create_preview(image_bytes)

                return {
                    "success": True,
                    "assetId": asset["id"],
                    "outputPath": str(output_path),
                    "previewBase64": preview_b64,
                }

            except Exception as e:
                error_str = str(e)
                if "429" in error_str or "RESOURCE_EXHAUSTED" in error_str:
                    wait_time = 60 * (attempt + 1)
                    print(f"[Engine] Rate limited, waiting {wait_time}s...")
                    time.sleep(wait_time)
                elif attempt < max_retries - 1:
                    time.sleep(5)
                else:
                    return {
                        "success": False,
                        "assetId": asset["id"],
                        "error": error_str,
                    }

        return {
            "success": False,
            "assetId": asset["id"],
            "error": "Max retries exceeded",
        }

    def generate_style_reference(
        self, api_key: str, model: str, style_description: str, output_dir: str
    ) -> dict:
        """Generate a style reference sheet."""
        client = self._get_client(api_key)

        prompt = f"""Create a 2x2 grid style reference sheet showing 4 sample game assets in this art style:

{style_description}

The 4 samples should be:
1. A character (top-left)
2. A prop/item (top-right)  
3. A UI element like a button or panel (bottom-left)
4. A background tile or environment piece (bottom-right)

Each quadrant should clearly demonstrate the art style's key characteristics.
Place on a neutral gray (#888888) background.
Make each sample distinct but visually cohesive."""

        try:
            response = client.models.generate_content(
                model=model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_modalities=["IMAGE", "TEXT"],
                    temperature=1.0,
                ),
            )

            image_bytes = self._extract_image(response)
            if not image_bytes:
                return {"success": False, "error": "No image generated"}

            # Save style reference
            out_path = Path(output_dir) / "style_reference.png"
            out_path.parent.mkdir(parents=True, exist_ok=True)

            img = Image.open(BytesIO(image_bytes))
            img.save(str(out_path))

            preview_b64 = self._create_preview(image_bytes)

            return {
                "success": True,
                "outputPath": str(out_path),
                "previewBase64": preview_b64,
            }
        except Exception as e:
            return {"success": False, "error": str(e)}

    def _build_prompt(self, asset: dict, style_config: dict) -> str:
        """Build a generation prompt from asset spec and style config."""
        parts = []

        # Style preamble
        if style_config.get("description"):
            parts.append(f"Art Style: {style_config['description']}")

        if style_config.get("guidelines"):
            parts.append(f"Style Guidelines: {style_config['guidelines']}")

        # Asset description
        parts.append(f"\nGenerate: {asset['subject']}")

        # Single sprite enforcement
        parts.append(
            "\nIMPORTANT: Generate exactly ONE single sprite/asset. "
            "Do NOT create a sprite sheet, grid, multiple frames, or multiple views. "
            "Do NOT show the same character from different angles. "
            "Do NOT tile or repeat the subject. "
            "Output a single isolated image of the subject in one pose/state only."
        )

        # Background handling
        bg_type = asset.get("backgroundType", "transparent")
        if bg_type == "transparent":
            parts.append(
                "Place the subject on a flat solid gray (#888888) background for easy background removal. "
                "The subject should NOT blend into the background."
            )
        elif bg_type == "solid":
            parts.append("Place on a clean solid background appropriate for an icon.")
        # scene type gets no background instruction

        # Composition
        parts.append(
            f"Output size: {asset.get('width', 512)}x{asset.get('height', 512)} pixels."
        )
        parts.append("Center the subject. Fill 70-85% of the frame.")

        # Extra instructions
        if asset.get("extraInstructions"):
            parts.append(asset["extraInstructions"])

        # Quality
        parts.append(
            "High quality, clean edges, game-ready asset. No text or watermarks."
        )

        return "\n".join(parts)

    def _extract_image(self, response) -> bytes | None:
        """Extract image bytes from Gemini response."""
        if not response.candidates:
            return None

        for part in response.candidates[0].content.parts:
            if hasattr(part, "inline_data") and part.inline_data:
                if part.inline_data.mime_type and "image" in part.inline_data.mime_type:
                    return part.inline_data.data
        return None

    def _save_asset(self, image_bytes: bytes, asset: dict, output_dir: str) -> Path:
        """Save generated image to the output directory."""
        category = asset.get("category", "misc").lower().replace(" ", "_")
        name = asset.get("id", "asset")

        out_dir = Path(output_dir) / category
        out_dir.mkdir(parents=True, exist_ok=True)

        out_path = out_dir / f"{name}.png"

        img = Image.open(BytesIO(image_bytes))

        # Resize to target dimensions
        target_w = asset.get("width", 512)
        target_h = asset.get("height", 512)
        if img.size != (target_w, target_h):
            img = img.resize((target_w, target_h), Image.LANCZOS)

        img.save(str(out_path))
        return out_path

    def _create_preview(self, image_bytes: bytes, max_size: int = 256) -> str:
        """Create a small base64 preview for the UI."""
        img = Image.open(BytesIO(image_bytes))
        img.thumbnail((max_size, max_size), Image.LANCZOS)

        buffer = BytesIO()
        img.save(buffer, format="PNG")
        return base64.b64encode(buffer.getvalue()).decode("utf-8")
