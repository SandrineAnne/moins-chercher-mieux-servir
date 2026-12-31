-- Relevé d'une base Oracle pour l'outil « Dossiers au clair ». LECTURE SEULE, sans lire aucune ligne des tables.
-- Il lit seulement le dictionnaire et les statistiques déjà calculées. Les bornes de valeurs (LOW_VALUE, HIGH_VALUE) ne sont PAS relevées : elles contiennent de vraies données.
-- Usage (SQL*Plus 12.2 ou plus, ou SQLcl) : sqlplus -S -L utilisateur@base @releve-base-oracle.sql NOM_DU_SCHEMA releve-SCHEMA.csv
-- Droit nécessaire : SELECT sur les tables du schéma, ou SELECT_CATALOG_ROLE. « modifie » est la date des dernières statistiques, pas celle des données. Version 0.4.0.
SET TERMOUT OFF FEEDBACK OFF VERIFY OFF HEADING ON PAGESIZE 0 LINESIZE 4000 TRIMSPOOL ON
WHENEVER SQLERROR EXIT FAILURE
SET TRANSACTION READ ONLY;
SET MARKUP CSV ON DELIMITER ';' QUOTE ON
SET PAGESIZE 50000
SPOOL &2
SELECT SYS_CONTEXT('USERENV', 'DB_NAME') AS "base", c.owner AS "schema", c.table_name AS "table", c.column_name AS "colonne",
       c.data_type AS "type", CASE c.nullable WHEN 'N' THEN 1 ELSE 0 END AS "obligatoire",
       CASE WHEN EXISTS (SELECT 1 FROM all_constraints k JOIN all_cons_columns kc ON kc.owner = k.owner AND kc.constraint_name = k.constraint_name WHERE k.constraint_type = 'P' AND k.owner = c.owner AND k.table_name = c.table_name AND kc.column_name = c.column_name) THEN 1 ELSE 0 END AS "cle",
       CASE WHEN EXISTS (SELECT 1 FROM all_constraints k JOIN all_cons_columns kc ON kc.owner = k.owner AND kc.constraint_name = k.constraint_name WHERE k.constraint_type = 'R' AND k.owner = c.owner AND k.table_name = c.table_name AND kc.column_name = c.column_name) THEN 1 ELSE 0 END AS "lien",
       t.num_rows AS "lignes", c.num_nulls AS "vides", c.num_distinct AS "distincts",
       CASE WHEN tc.comments IS NULL THEN 0 ELSE 1 END AS "table_decrite", CASE WHEN cc.comments IS NULL THEN 0 ELSE 1 END AS "colonne_decrite",
       TO_CHAR(t.last_analyzed, 'YYYY-MM-DD') AS "modifie"
FROM all_tab_columns c JOIN all_tables t ON t.owner = c.owner AND t.table_name = c.table_name
LEFT JOIN all_tab_comments tc ON tc.owner = c.owner AND tc.table_name = c.table_name
LEFT JOIN all_col_comments cc ON cc.owner = c.owner AND cc.table_name = c.table_name AND cc.column_name = c.column_name
WHERE c.owner = UPPER('&1') AND t.temporary = 'N' AND c.table_name NOT LIKE 'BIN$%'
ORDER BY c.table_name, c.column_id;
SPOOL OFF
EXIT SUCCESS
