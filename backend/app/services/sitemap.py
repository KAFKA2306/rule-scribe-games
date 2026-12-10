import os
import xml.etree.ElementTree as ET
from datetime import datetime

from app.core.supabase import list_recent
from app.services.search_visibility import should_hide_game_from_search

NS_SITEMAP = "http://www.sitemaps.org/schemas/sitemap/0.9"
NS_IMAGE = "http://www.google.com/schemas/sitemap-image/1.1"
ET.register_namespace("", NS_SITEMAP)
ET.register_namespace("image", NS_IMAGE)
STATIC_LASTMOD = "2025-12-20"


def _append_url(root: ET.Element, loc: str, lastmod: str, changefreq: str, priority: str) -> ET.Element:
    entry = ET.SubElement(root, f"{{{NS_SITEMAP}}}url")
    for tag, value in (("loc", loc), ("lastmod", lastmod), ("changefreq", changefreq), ("priority", priority)):
        ET.SubElement(entry, f"{{{NS_SITEMAP}}}{tag}").text = value
    return entry


async def get_sitemap_xml() -> str:
    base_url = os.getenv("NEXT_PUBLIC_BASE_URL", "https://bodoge-no-mikata.vercel.app")
    games = (await list_recent(limit=50000))["data"]
    root = ET.Element(f"{{{NS_SITEMAP}}}urlset")
    _append_url(root, f"{base_url}/", STATIC_LASTMOD, "daily", "1.0")
    _append_url(root, f"{base_url}/data", STATIC_LASTMOD, "weekly", "0.8")

    for game in games:
        if should_hide_game_from_search(game):
            continue
        slug = str(game["slug"]).strip()

        lastmod = STATIC_LASTMOD
        if updated := game.get("updated_at"):
            try:
                lastmod = datetime.fromisoformat(updated.replace("Z", "+00:00")).strftime("%Y-%m-%d")
            except (AttributeError, TypeError, ValueError):
                lastmod = STATIC_LASTMOD
        entry = _append_url(root, f"{base_url}/games/{slug}", lastmod, "weekly", "0.7")
        if image_url := game.get("image_url"):
            image = ET.SubElement(entry, f"{{{NS_IMAGE}}}image")
            ET.SubElement(image, f"{{{NS_IMAGE}}}loc").text = (
                f"{base_url}{image_url}" if image_url.startswith("/") else image_url
            )
    xml_str = ET.tostring(root, encoding="unicode", method="xml")
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + xml_str
