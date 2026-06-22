{% macro parse_brl(col) %}
  CASE
    WHEN {{ col }} IS NULL OR TRIM({{ col }}) = ''
      THEN NULL
    WHEN {{ col }} LIKE ',%'
      THEN ('0' || REPLACE({{ col }}, ',', '.'))::numeric
    ELSE
      REPLACE(REPLACE({{ col }}, '.', ''), ',', '.')::numeric
  END
{% endmacro %}