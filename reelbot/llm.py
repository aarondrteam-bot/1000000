"""Cliente LLM gratuito por defecto (Gemini, capa gratuita).

Proveedor según la variable LLM_PROVIDER:
  - gemini    (por defecto, gratis con GEMINI_API_KEY de aistudio.google.com)
  - anthropic (opcional, de pago, con ANTHROPIC_API_KEY)
En modo "manual" no se llama a ningún LLM: los guiones los escribe Claude Code
en accounts/<id>/queue/*.json cuando se lo pides.
"""
from __future__ import annotations

import json
import os
import re
import time

import requests


class LLMError(RuntimeError):
    pass


def _gemini(prompt: str, system: str, json_mode: bool) -> str:
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise LLMError("Falta GEMINI_API_KEY")
    model = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    body = {
        "systemInstruction": {"parts": [{"text": system}]},
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.9},
    }
    if json_mode:
        body["generationConfig"]["responseMimeType"] = "application/json"
    for attempt in range(4):
        r = requests.post(url, json=body, headers={"x-goog-api-key": key}, timeout=120)
        if r.status_code in (429, 500, 503):  # límite de la capa gratuita: reintenta
            time.sleep(20 * (attempt + 1))
            continue
        if not r.ok:
            raise LLMError(f"Gemini {r.status_code}: {r.text[:300]}")
        data = r.json()
        try:
            return "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"])
        except (KeyError, IndexError) as e:
            raise LLMError(f"Respuesta inesperada de Gemini: {json.dumps(data)[:300]}") from e
    raise LLMError("Gemini: demasiados reintentos (límite de la capa gratuita)")


def _anthropic(prompt: str, system: str, json_mode: bool) -> str:
    key = os.environ.get("ANTHROPIC_API_KEY")
    if not key:
        raise LLMError("Falta ANTHROPIC_API_KEY")
    model = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-5-5")
    r = requests.post(
        "https://api.anthropic.com/v1/messages",
        headers={"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"},
        json={
            "model": model,
            "max_tokens": 4000,
            "system": system + ("\nResponde SOLO con JSON válido." if json_mode else ""),
            "messages": [{"role": "user", "content": prompt}],
        },
        timeout=180,
    )
    if not r.ok:
        raise LLMError(f"Anthropic {r.status_code}: {r.text[:300]}")
    return "".join(b.get("text", "") for b in r.json()["content"] if b.get("type") == "text")


def complete(prompt: str, system: str = "", json_mode: bool = False) -> str:
    provider = os.environ.get("LLM_PROVIDER", "gemini").lower()
    fn = {"gemini": _gemini, "anthropic": _anthropic}.get(provider)
    if not fn:
        raise LLMError(f"LLM_PROVIDER desconocido: {provider}")
    return fn(prompt, system, json_mode)


def complete_json(prompt: str, system: str = ""):
    text = complete(prompt, system, json_mode=True)
    m = re.search(r"\{.*\}|\[.*\]", text, re.S)
    if not m:
        raise LLMError(f"No hay JSON en la respuesta: {text[:300]}")
    return json.loads(m.group(0))
