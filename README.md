# CineMatch - Recomendaciones de Películas y Series

Aplicación web para descubrir, buscar y guardar películas y series con recomendaciones personalizadas.

## Funcionalidades

- **Búsqueda** por título, género y año
- **Puntuaciones** de IMDb y Rotten Tomatoes
- **Recomendaciones** por películas/series similares
- **Listas de reproducción** (Top 10, Por ver, personalizadas)
- **Trailers** de YouTube integrados en los detalles
- **Reviews** de usuarios con puntuación por estrellas

## Stack Tecnológico

| Área | Tecnología |
|------|-----------|
| Frontend | Angular 21 (Standalone, Signals) |
| Backend | Django 5 + Django REST Framework |
| Auth | JWT (SimpleJWT) |
| APIs externas | TMDB (datos de películas) + OMDB (ratings) |
| Base de datos | SQLite (dev) / PostgreSQL (prod) |

## Requisitos Previos

- Python 3.11+
- Node.js 20+
- API Key de [TMDB](https://www.themoviedb.org/settings/api) (gratuita)
- API Key de [OMDB](https://www.omdbapi.com/apikey.aspx) (gratuita)

## Instalación

### Backend

```bash
cd backend

# Crear entorno virtual
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
copy .env.example .env
# Editar .env con tus API keys

# Migraciones
python manage.py makemigrations
python manage.py migrate

# Crear superusuario (opcional)
python manage.py createsuperuser

# Iniciar servidor
python manage.py runserver
```

### Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar dev server
ng serve
```

La app estará disponible en `http://localhost:4200` y el backend en `http://localhost:8000`.

## Estructura del Proyecto

```
backend/
├── config/              # Configuración de Django
├── apps/
│   ├── authentication/  # Registro, login, perfil (JWT)
│   ├── movies/          # Integración con TMDB/OMDB (SOLID providers)
│   ├── reviews/         # Reviews de usuarios
│   └── playlists/       # Listas de reproducción
└── manage.py

frontend/
├── src/app/
│   ├── core/
│   │   ├── models/      # Interfaces TypeScript
│   │   ├── services/    # Servicios con Signals
│   │   ├── guards/      # Auth guard
│   │   └── interceptors/# JWT interceptor
│   ├── features/
│   │   ├── home/        # Página principal (trending)
│   │   ├── search/      # Búsqueda con filtros
│   │   ├── detail/      # Detalle + trailer + reviews + similares
│   │   ├── auth/        # Login y registro
│   │   ├── playlists/   # Gestión de listas
│   │   └── profile/     # Perfil de usuario
│   └── shared/
│       └── components/  # MovieCard, Navbar, StarRating
└── package.json
```

## Endpoints API

### Auth
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Registro |
| POST | `/api/auth/login/` | Login (devuelve JWT) |
| POST | `/api/auth/token/refresh/` | Refrescar JWT |
| GET/PATCH | `/api/auth/profile/` | Perfil del usuario |

### Movies
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/movies/search/?q=...&type=movie` | Buscar por título |
| GET | `/api/movies/discover/?genre=28&year=2024` | Descubrir por filtros |
| GET | `/api/movies/genres/?type=movie` | Listar géneros |
| GET | `/api/movies/trending/?type=movie` | Tendencias |
| GET | `/api/movies/{id}/?type=movie` | Detalle (con ratings) |
| GET | `/api/movies/{id}/videos/` | Trailers |
| GET | `/api/movies/{id}/similar/` | Similares |
| GET | `/api/movies/{id}/recommendations/` | Recomendados |

### Reviews
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/reviews/?tmdb_id=123&type=movie` | Listar reviews |
| POST | `/api/reviews/` | Crear review |
| GET | `/api/reviews/mine/` | Mis reviews |
| PATCH/DELETE | `/api/reviews/{id}/` | Editar/Borrar |

### Playlists
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET/POST | `/api/playlists/` | Mis listas |
| GET | `/api/playlists/public/` | Listas públicas |
| GET/PATCH/DELETE | `/api/playlists/{id}/` | Detalle lista |
| POST | `/api/playlists/{id}/items/` | Añadir item |
| DELETE | `/api/playlists/{id}/items/{item_id}/` | Quitar item |

## Principios de Diseño

### SOLID
- **S**: Cada servicio/componente tiene una única responsabilidad
- **O**: Providers abstractos permiten cambiar de API sin tocar código existente
- **L**: TMDBSearchProvider es sustituible por cualquier implementación de MovieSearchProvider
- **I**: Interfaces segregadas (MovieSearchProvider ≠ MovieDetailProvider ≠ ExternalRatingProvider)
- **D**: Views dependen de abstracciones (services.py factory), no de clases concretas

### Anti-STUPID
- Sin singletons globales (inyección de dependencias)
- Sin acoplamiento fuerte (interfaces abstractas)
- Código testeable (servicios inyectables)
- Sin optimización prematura
- Nombres descriptivos
- Sin duplicación (DRY)
