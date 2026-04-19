import requests
from ..core.config import settings
import logging

logger = logging.getLogger(__name__)

def send_whatsapp_message(message: str) -> bool:
    try:
        response = requests.post(settings.WHATSAPP_BOT_URL, json={"message": message})
        response.raise_for_status()
        return True
    except requests.exceptions.RequestException as e:
        logger.error(f"WhatsApp Bot Error: {e}")
        return False
