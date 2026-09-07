import os
import requests
import matplotlib.pyplot as plt
import textwrap

# Configuración y autenticación con la API de GitHub
GITHUB_TOKEN = os.getenv('GITHUB_TOKEN')
GITHUB_REPOSITORY = os.getenv('GITHUB_REPOSITORY') # formato "usuario/repositorio"

os.makedirs('docs', exist_ok=True)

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
        continue # Ignorar Pull Requests
        
    labels = [label['name'] for label in issue.get('labels', [])]
    state = issue['state']
    title = issue['title']
    
    for label in moscow.keys():
        if label in labels:
            moscow[label].append({"title": title, "state": state})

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
    
    y_offset = q['y'] - 0.08
    for item in moscow[key]:
        # Preparar el texto base y el estilo según si está completada
        if item['state'] == "closed":
            base_text = f"✅ {item['title']} (Completada)"
            color = 'green'
            weight = 'bold'
        else:
            base_text = f"• {item['title']}"
            color = 'black'
            weight = 'normal'
            
        # 1. Envolver el texto a un máximo de 55 caracteres por línea
        wrapped_text = textwrap.fill(base_text, width=55)
        
        # 2. Dibujar el texto multilínea
        ax.text(q['x'], y_offset, wrapped_text, fontsize=11, color=color, fontweight=weight, va='top')
        
        # 3. Calcular el espaciado dinámico hacia abajo
        cantidad_lineas = wrapped_text.count('\n') + 1
        y_offset -= (0.035 * cantidad_lineas) + 0.015

plt.tight_layout()
# Guardar el gráfico como imagen en el repositorio
plt.savefig('docs/moscow_graph.png', facecolor='white', bbox_inches='tight', dpi=150)