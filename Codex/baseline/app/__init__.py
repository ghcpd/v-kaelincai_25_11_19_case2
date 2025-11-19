"""
Baseline Order Detail Page package.

The baseline implementation intentionally mirrors the legacy experience
that motivated the redesign. Tests rely on the exported
``OrderDetailPage`` class.
"""

from .order_detail import OrderDetailPage

__all__ = ["OrderDetailPage"]
