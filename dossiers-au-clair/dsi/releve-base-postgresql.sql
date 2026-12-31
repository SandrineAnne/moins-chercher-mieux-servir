-- Relevé d'une base PostgreSQL pour l'outil « Dossiers au clair ». LECTURE SEULE, sans lire aucune ligne des tables.
-- Il lit seulement le catalogue et les statistiques : noms, types, nombre de lignes estimé, part de vides estimée.
-- Les exemples de valeurs gardés par PostgreSQL (most_common_vals, histogram_bounds) ne sont PAS relevés : ils contiennent de vraies données.
-- Usage : psql -X -q -d NOM_DE_LA_BASE -f releve-base-postgresql.sql -o releve-NOM.csv
-- Statistiques absentes ou anciennes : les colonnes « vides » et « distincts » restent vides. Version 0.4.0.
\set ON_ERROR_STOP on
SET default_transaction_read_only = on;
SET client_encoding = 'UTF8';
\pset format csv
\pset csv_fieldsep ';'
\pset tuples_only off
\pset footer off
SELECT current_database() AS base, n.nspname AS schema, c.relname AS "table", a.attname AS colonne,
       format_type(a.atttypid, a.atttypmod) AS type,
       CASE WHEN a.attnotnull THEN 1 ELSE 0 END AS obligatoire,
       CASE WHEN EXISTS (SELECT 1 FROM pg_index i WHERE i.indrelid = c.oid AND i.indisprimary AND a.attnum = ANY (i.indkey)) THEN 1 ELSE 0 END AS cle,
       CASE WHEN EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = c.oid AND k.contype = 'f' AND a.attnum = ANY (k.conkey)) THEN 1 ELSE 0 END AS lien,
       CASE WHEN c.reltuples < 0 THEN NULL ELSE c.reltuples::bigint END AS lignes,
       CASE WHEN s.null_frac IS NULL OR c.reltuples < 0 THEN NULL ELSE round((s.null_frac * c.reltuples)::numeric) END AS vides,
       CASE WHEN s.n_distinct IS NULL OR c.reltuples < 0 THEN NULL WHEN s.n_distinct < 0 THEN round((-s.n_distinct * c.reltuples)::numeric) ELSE round(s.n_distinct::numeric) END AS distincts,
       CASE WHEN coalesce(obj_description(c.oid, 'pg_class'), '') <> '' THEN 1 ELSE 0 END AS table_decrite,
       CASE WHEN coalesce(col_description(c.oid, a.attnum), '') <> '' THEN 1 ELSE 0 END AS colonne_decrite,
       NULL AS modifie
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace JOIN pg_attribute a ON a.attrelid = c.oid
LEFT JOIN pg_stats s ON s.schemaname = n.nspname AND s.tablename = c.relname AND s.attname = a.attname AND NOT s.inherited
WHERE c.relkind IN ('r', 'p') AND a.attnum > 0 AND NOT a.attisdropped AND n.nspname NOT IN ('pg_catalog', 'information_schema') AND n.nspname NOT LIKE 'pg_toast%'
ORDER BY 2, 3, a.attnum;
