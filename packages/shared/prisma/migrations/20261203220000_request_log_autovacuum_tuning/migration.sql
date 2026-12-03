-- Per-table autovacuum thresholds for RequestLog.
--
-- RequestLog is large and almost insert-only. With the default thresholds
-- (20% of the table) autovacuum ran roughly every 2-3 weeks, so the visibility
-- map was never set for recent rows. The dashboard/dev statistics queries rely
-- on index-only scans over "RequestLog_teamId_createdAt_stats_idx"; without an
-- up to date visibility map every recent row costs a random heap fetch and a
-- 30 day aggregation took 10+ seconds.
--
-- Vacuuming after ~2% inserts keeps recent pages all-visible. An insert-driven
-- vacuum only visits pages that are not yet all-visible, so it stays cheap.
ALTER TABLE "RequestLog" SET (
    autovacuum_vacuum_insert_scale_factor = 0.02,
    autovacuum_vacuum_scale_factor = 0.05,
    autovacuum_analyze_scale_factor = 0.02
);
