import os
import requests
import matplotlib.pyplot as plt
import textwrap

# Configuración y autenticación con la API de GitHub
GITHUB_TOKEN = os.getenv('GITHUB_TOKEN')
GITHUB_REPOSITORY = os.getenv('GITHUB_REPOSITORY')  # formato "usuario/repositorio"

os.makedirs('api/docs', exist_ok=True)

headers = {
    "Authorization": f"Bearer {GITHUB_TOKEN}",
    "Accept": "application/vnd.github.v3+json"
}

url = f"https://api.github.com/repos/{GITHUB_REPOSITORY}/issues?state=all&per_page=100"
response = requests.get(url, headers=headers)
issues = response.json()

# Diccionario para agrupar las issues
moscow = {
    "Must Have": [],
    "Should Have": [],
    "Could Have": [],
    "Won't Have": []
}

# Filtrar y clasificar issues
for issue in issues:
    if "pull_request" in issue:
        continue  # Ignorar Pull Requests

    labels = [label['name'] for label in issue.get('labels', [])]
    state = issue['state']
    title = issue['title']

    for label in moscow.keys():
        if label in labels:
            moscow[label].append({"title": title, "state": state})

# ---------------------------------------------------------------
# Parámetros de layout (todo lo que controla que no se desborde)
# ---------------------------------------------------------------
WRAP_WIDTH = 42          # caracteres por línea (ancho del texto)
MAX_LINES_PER_ITEM = 2   # máximo de líneas por issue (se trunca con "…")
FONT_SIZE = 10
LINE_HEIGHT = 0.032      # alto de cada línea en coords de eje (0-1)
ITEM_GAP = 0.012         # espacio extra entre items
TOP_QUADRANT_BOTTOM_LIMIT = 0.52   # no bajar de acá en cuadrantes de arriba
BOTTOM_QUADRANT_BOTTOM_LIMIT = 0.02  # no bajar de acá en cuadrantes de abajo

# Configuración del gráfico (Fondo blanco)
fig, ax = plt.subplots(figsize=(12, 8))
fig.patch.set_facecolor('white')
ax.set_facecolor('white')

# Dibujar los 2 ejes para formar los cuadrantes
ax.axhline(0.5, color='black', linewidth=2)
ax.axvline(0.5, color='black', linewidth=2)
ax.set_xlim(0, 1)
ax.set_ylim(0, 1)
ax.axis('off')

# Configuración de los cuadrantes (Posición y Colores)
quadrants = {
    "Must Have": {"x": 0.05, "y": 0.95, "color": "#d73a49", "title": "Must Have"},
    "Should Have": {"x": 0.55, "y": 0.95, "color": "#fb8532", "title": "Should Have"},
    "Could Have": {"x": 0.05, "y": 0.45, "color": "#0366d6", "title": "Could Have"},
    "Won't Have": {"x": 0.55, "y": 0.45, "color": "#6a737d", "title": "Won't Have"}
}

# Dibujar textos en el gráfico
for key, q in quadrants.items():
    # Título del cuadrante
    ax.text(q['x'], q['y'], q['title'], fontsize=18, fontweight='bold', color=q['color'], va='top')

    # Límite inferior según si es cuadrante de arriba o de abajo
    bottom_limit = TOP_QUADRANT_BOTTOM_LIMIT if q['y'] == 0.95 else BOTTOM_QUADRANT_BOTTOM_LIMIT

    y_offset = q['y'] - 0.08
    items = moscow[key]
    shown_count = 0

    for idx, item in enumerate(items):
        # Preparar el texto base y el estilo según si está completada
        if item['state'] == "closed":
            base_text = f"✔ {item['title']} (Completada)"
            color = 'green'
            weight = 'bold'
        else:
            base_text = f"• {item['title']}"
            color = 'black'
            weight = 'normal'

        # Truncar a máximo MAX_LINES_PER_ITEM líneas, cortando el texto
        # (no las issues, solo el título largo) con "…" al final si no entra
        wrapped_text = textwrap.fill(
            base_text,
            width=WRAP_WIDTH,
            max_lines=MAX_LINES_PER_ITEM,
            placeholder=" …"
        )

        cantidad_lineas = wrapped_text.count('\n') + 1
        needed_height = (LINE_HEIGHT * cantidad_lineas) + ITEM_GAP

        # ¿Entra este item sin pisarse con el otro cuadrante?
        # Si es el último item y no entran los "+N más", igual lo probamos,
        # pero dejamos margen para el aviso de overflow si hace falta.
        remaining_items = len(items) - idx
        if y_offset - needed_height < bottom_limit:
            # No entra: cortamos acá y avisamos cuántas quedaron afuera
            restantes = len(items) - shown_count
            if restantes > 0:
                ax.text(
                    q['x'], y_offset, f"… +{restantes} más issue(s)",
                    fontsize=FONT_SIZE, color='gray', fontstyle='italic', va='top'
                )
            break

        ax.text(q['x'], y_offset, wrapped_text, fontsize=FONT_SIZE, color=color,
                 fontweight=weight, va='top')

        y_offset -= needed_height
        shown_count += 1

plt.tight_layout()
# Guardar el gráfico como imagen en el repositorio
plt.savefig('api/docs/moscow_graph.png', facecolor='white', bbox_inches='tight', dpi=150)
