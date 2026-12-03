"""Carga de la configuración de cada cuenta (accounts/<id>/account.yaml)."""
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
ACCOUNTS_DIR = ROOT / "accounts"

try:  # .env local (nunca se sube al repo)
    from dotenv import load_dotenv

    load_dotenv(ROOT / ".env")
except ImportError:  # pragma: no cover
    pass

# En GitHub Actions todos los secretos llegan juntos en SECRETS_JSON, así cada cuenta
# nueva solo necesita añadir sus secretos, sin tocar los workflows.
if os.environ.get("SECRETS_JSON"):
    import json as _json

    for _k, _v in _json.loads(os.environ["SECRETS_JSON"]).items():
        os.environ.setdefault(_k, str(_v))


@dataclass
class Account:
    id: str
    dir: Path
    cfg: dict

    # Rutas de trabajo de la cuenta
    @property
    def queue_dir(self) -> Path:
        return self.dir / "queue"

    @property
    def out_dir(self) -> Path:
        return ROOT / "output" / self.id

    @property
    def stats_dir(self) -> Path:
        return self.dir / "stats"

    @property
    def posted_log(self) -> Path:
        return self.dir / "posted.jsonl"

    @property
    def learnings_file(self) -> Path:
        return self.dir / "learnings.md"

    @property
    def prompt_overrides_file(self) -> Path:
        return self.dir / "prompt_overrides.md"

    @property
    def reference_file(self) -> Path:
        return self.dir / "reference_analysis.md"

    def get(self, dotted: str, default=None):
        node = self.cfg
        for part in dotted.split("."):
            if not isinstance(node, dict) or part not in node:
                return default
            node = node[part]
        return node

    def secret(self, key: str) -> str | None:
        """Lee un secreto por el nombre configurado (GitHub Secret / .env)."""
        name = self.get(f"instagram.{key}")
        return os.environ.get(name) if name else None


def load_account(account_id: str) -> Account:
    d = ACCOUNTS_DIR / account_id
    with open(d / "account.yaml", encoding="utf-8") as f:
        cfg = yaml.safe_load(f)
    acc = Account(id=account_id, dir=d, cfg=cfg)
    for p in (acc.queue_dir, acc.out_dir, acc.stats_dir):
        p.mkdir(parents=True, exist_ok=True)
    return acc


def list_accounts() -> list[str]:
    return sorted(p.name for p in ACCOUNTS_DIR.iterdir() if (p / "account.yaml").exists())
