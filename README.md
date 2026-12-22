# Postmarked, 2027 — Postcards from My Future Self

> Don't just visualize your future. Experience it, personalize it, and take the first step toward it.

![Python](https://img.shields.io/badge/Python-3.10+-3776AB)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688)
![JavaScript](https://img.shields.io/badge/JavaScript-Frontend-F7DF1E)
![AI](https://img.shields.io/badge/AI-Assisted-8A2BE2)
![Offline](https://img.shields.io/badge/Offline-Ready-success)

## Overview

Postmarked 2027 is an interactive, AI-assisted vision board that transforms personal aspirations into meaningful visual experiences.

Instead of presenting goals through a traditional static collage, the application introduces an immersive postcard-based experience where users can explore imagined moments from their future selves and discover actionable steps toward achieving them.

The project combines creative storytelling, full-stack engineering, and generative AI-assisted design into a lightweight, personalized digital experience.

## Project Objective

The objective is to bridge the gap between visualization and action by transforming abstract aspirations into specific, meaningful, and achievable future moments.

The application focuses on:

- Personalized goal visualization.
- Interactive storytelling.
- Action-oriented personal development.
- AI-assisted creative exploration.
- Accessible and lightweight web experiences.
- Privacy-conscious and offline-ready functionality.

## Vision Board Themes

| Theme | Future vision |
|---|---|
| AI & Career | Build meaningful AI products that solve real-world problems. |
| Communication | Express ideas clearly and confidently. |
| Family | Create meaningful moments with loved ones. |
| Health & Wellbeing | Build a healthier and more disciplined lifestyle. |
| Travel | Explore new destinations and create memorable experiences. |

## Key Features

- Interactive future-self postcards.
- Customizable goals and descriptions.
- Drag-and-drop card rearrangement.
- Personalized image replacement.
- Actionable January milestones.
- AI-assisted image prompt creation.
- Responsive desktop and mobile layouts.
- Standalone HTML export.
- Offline accessibility.
- No mandatory API keys or paid AI subscriptions.

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | Python, FastAPI |
| Frontend | HTML5, CSS3, JavaScript |
| AI-assisted creativity | ChatGPT, Generative AI |
| Architecture | Lightweight client-server architecture |
| Export | Self-contained HTML |
| Testing | Automated Python and browser validation |
| Development | PyCharm, Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[Interactive Web Interface]
    B --> C[Vision Board Editor]
    C --> D[Goal and Caption Management]
    C --> E[Image Management]
    C --> F[Card Rearrangement]
    C --> G[AI Prompt Builder]
    G --> H[External ChatGPT Workspace]
    I[Python FastAPI Server] --> B
    C --> J[Standalone HTML Export]
    J --> K[Offline Browser Experience]
```

## Application Workflow

1. Open the interactive vision board.
2. Explore the five future-self postcards.
3. Personalize the goals, captions, and images.
4. Rearrange the postcards according to personal priorities.
5. Explore actionable first steps.
6. Generate creative prompts when additional imagery is needed.
7. Export the personalized board as a standalone HTML file.
8. Open or share the exported board without requiring the backend.

## Getting Started

### Prerequisites

- Python 3.10 or above
- Git
- PyCharm or VS Code
- A modern web browser

### Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/postmarked-2027.git
cd postmarked-2027
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the environment on macOS or Linux:

```bash
source .venv/bin/activate
```

On Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Run the application:

```bash
python main.py
```

Open the application:

http://127.0.0.1:8000

## Live Demo

https://postmarked-2027-vision-board.actualcedar64.chatgpt.site

## Performance and Design Principles

- Minimal runtime dependencies.
- Lightweight frontend implementation.
- No mandatory external AI API calls.
- No database dependency for the core experience.
- Responsive user interface.
- Offline-compatible exported artifacts.
- Separation of application serving and client-side interactions.

## What Makes This Project Different?

Traditional vision boards focus primarily on visual inspiration. Postmarked 2027 combines visualization, storytelling, personalization, and actionable milestones.

Every postcard represents not only a desired future but also a practical first step toward achieving it.

## Future Enhancements

- React and TypeScript frontend.
- AI-powered personalized goal recommendations.
- LangGraph-based goal-planning agents.
- Intelligent milestone generation.
- Progress tracking and reflection dashboards.
- Optional cloud synchronization.
- Multiple vision board templates.
- Multimodal AI integration.

## Author

**Soumya Ranjan Mishra**

Python Full-Stack & AI Lead Engineer

Passionate about building scalable applications, generative AI solutions, and meaningful digital experiences.

## Acknowledgments

Created as part of the 2027 Vision Board creative challenge using ChatGPT-assisted ideation, design, and development.
