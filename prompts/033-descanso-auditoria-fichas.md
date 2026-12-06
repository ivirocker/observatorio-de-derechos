# Encargo 033 — evitar ciclos de auditoría

Si el agente revisa 3 veces una misma ficha y no encuentra nuevos datos para actualizarla marca la ficha como ya revisada para no volver a revisarla hasta que no pasen 90 dias y que no sea un bucle infinito que relentice la actualizacion de otras fichas.
