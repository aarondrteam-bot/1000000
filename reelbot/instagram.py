"""API oficial de Instagram: publicar Reels (subida directa, sin hosting) e insights.

Gratis. Requiere una cuenta profesional y un token de larga duración con
instagram_content_publish e instagram_manage_insights (ver docs/SETUP_META.md).
"""
from __future__ import annotations

import time
from pathlib import Path

import requests

from .config import Account

REEL_METRICS = ["reach", "views", "likes", "comments", "shares", "saved", "total_interactions",
                "ig_reels_avg_watch_time", "ig_reels_video_view_total_time"]
EXTRA_METRICS = ["profile_visits", "follows"]


class IGError(RuntimeError):
    pass


class IG:
    def __init__(self, acc: Account):
        self.acc = acc
        self.token = acc.secret("token_secret")
        self.user_id = acc.secret("user_id_secret")
        if not self.token or not self.user_id:
            raise IGError(f"Faltan {acc.get('instagram.token_secret')} / {acc.get('instagram.user_id_secret')}")
        self.ver = acc.get("instagram.api_version", "v23.0")
        host = "graph.facebook.com" if acc.get("instagram.login") == "facebook" else "graph.instagram.com"
        self.base = f"https://{host}/{self.ver}"

    def _req(self, method: str, path: str, **params):
        params["access_token"] = self.token
        r = requests.request(method, f"{self.base}/{path}", params=params, timeout=60)
        data = r.json() if r.content else {}
        if not r.ok or "error" in data:
            raise IGError(f"{method} {path}: {data.get('error', r.text)}")
        return data

    # ---------- Publicación ----------
    def publish_reel(self, video: Path, caption: str) -> dict:
        c = self._req("POST", f"{self.user_id}/media", media_type="REELS", upload_type="resumable",
                      caption=caption, share_to_feed="true")
        cid = c["id"]
        size = video.stat().st_size
        with open(video, "rb") as f:
            up = requests.post(
                f"https://rupload.facebook.com/ig-api-upload/{self.ver}/{cid}",
                headers={"Authorization": f"OAuth {self.token}", "offset": "0", "file_size": str(size)},
                data=f, timeout=600,
            )
        if not up.ok:
            raise IGError(f"Subida fallida: {up.status_code} {up.text[:300]}")
        for _ in range(60):  # hasta ~10 min procesando
            st = self._req("GET", cid, fields="status_code,status")
            if st.get("status_code") == "FINISHED":
                break
            if st.get("status_code") in ("ERROR", "EXPIRED"):
                raise IGError(f"Instagram rechazó el vídeo: {st}")
            time.sleep(10)
        else:
            raise IGError("Tiempo de procesado agotado")
        pub = self._req("POST", f"{self.user_id}/media_publish", creation_id=cid)
        info = self._req("GET", pub["id"], fields="id,permalink,timestamp")
        return info

    def comment(self, media_id: str, text: str) -> None:
        self._req("POST", f"{media_id}/comments", message=text)

    # ---------- Perfil y estadísticas ----------
    def profile(self) -> dict:
        return self._req("GET", self.user_id, fields="username,name,followers_count,media_count")

    def list_media(self, limit: int = 100) -> list[dict]:
        out, after = [], None
        while len(out) < limit:
            params = dict(fields="id,caption,media_product_type,timestamp,permalink,like_count,comments_count", limit=50)
            if after:
                params["after"] = after
            data = self._req("GET", f"{self.user_id}/media", **params)
            out += data.get("data", [])
            after = data.get("paging", {}).get("cursors", {}).get("after")
            if not after or not data.get("paging", {}).get("next"):
                break
        return out

    def media_insights(self, media_id: str) -> dict:
        res = {}
        try:
            data = self._req("GET", f"{media_id}/insights", metric=",".join(REEL_METRICS))
            res.update({m["name"]: m["values"][0]["value"] for m in data.get("data", [])})
        except IGError:
            for m in REEL_METRICS:  # alguna métrica no disponible: se piden una a una
                try:
                    d = self._req("GET", f"{media_id}/insights", metric=m)
                    res[m] = d["data"][0]["values"][0]["value"]
                except IGError:
                    pass
        for m in EXTRA_METRICS:
            try:
                d = self._req("GET", f"{media_id}/insights", metric=m)
                res[m] = d["data"][0]["values"][0]["value"]
            except IGError:
                pass
        return res

    def account_insights(self) -> dict:
        res = {}
        for m in ["reach", "profile_views", "profile_links_taps", "website_clicks", "follower_count"]:
            try:
                d = self._req("GET", f"{self.user_id}/insights", metric=m, period="day", metric_type="total_value")
                v = d["data"][0]
                res[m] = v.get("total_value", {}).get("value", v.get("values", [{}])[-1].get("value"))
            except (IGError, KeyError, IndexError):
                pass
        return res

    def business_discovery(self, username: str, n: int = 30) -> dict | None:
        """Datos públicos de otra cuenta profesional (solo con inicio de sesión de Facebook)."""
        if self.acc.get("instagram.login") != "facebook":
            return None
        fields = (f"business_discovery.username({username}){{username,followers_count,media_count,"
                  f"media.limit({n}){{caption,like_count,comments_count,timestamp,media_product_type,permalink,view_count}}}}")
        try:
            return self._req("GET", self.user_id, fields=fields).get("business_discovery")
        except IGError as e:
            print(f"[business_discovery] {e}")
            return None
