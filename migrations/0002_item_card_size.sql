-- Per-item card size, aligned with upstream v2.0.2's cardSize field:
-- 1 = 1x1, 2 = 1x2, 3 = 2x2. Default 1 keeps every existing item unchanged.
-- 项目卡片尺寸 (对齐上游 v2.0.2 的 cardSize): 1=1x1, 2=1x2, 3=2x2。默认 1 不影响已有数据。
ALTER TABLE item_icon ADD COLUMN card_size INTEGER NOT NULL DEFAULT 1;
