# Furniture Database

This directory contains the JSON database for all furniture items in the game.

## File: furniture.json

This file contains all the furniture/items that can be purchased and placed in the game.

### Structure

Each furniture item has the following properties:

```json
{
  "id": "unique-item-id",
  "name": "Display Name",
  "description": "Short description of the item",
  "cost": 100,
  "color": "#HEXCOLOR",
  "attractiveness": 5,
  "size": {
    "width": 2,
    "height": 2
  },
  "image": "🪑",
  "animalHitRates": {
    "Fluffy": 5,
    "Whiskers": 4,
    "Shadow": 3,
    "Mittens": 5
  }
}
```

### Field Descriptions

- **id**: Unique identifier for the item (must be unique)
- **name**: Display name shown to players
- **description**: Short description of the item
- **cost**: Price in coins to purchase the item
- **color**: Background color for the item card (hex format)
- **attractiveness**: How attractive this item is to cats (1-5, higher = more visits)
- **size**: Grid space the item occupies
  - **width**: Number of tiles horizontally (1 or 2)
  - **height**: Number of tiles vertically (1 or 2)
- **image**: Emoji or image path to display for the item
- **animalHitRates**: Probability weights for each cat type
  - Higher numbers = higher chance that cat type will visit
  - Numbers are relative weights, not percentages
  - Available cat types: Fluffy, Whiskers, Shadow, Mittens

### Example: Adding a New Item

```json
{
  "id": "cozy-blanket",
  "name": "Cozy Blanket",
  "description": "Warm and comfortable blanket",
  "cost": 75,
  "color": "#FFD700",
  "attractiveness": 3,
  "size": {
    "width": 1,
    "height": 1
  },
  "image": "🪑",
  "animalHitRates": {
    "Fluffy": 10,
    "Whiskers": 2,
    "Shadow": 5,
    "Mittens": 3
  }
}
```

### Cat Types & Money Drop Rates

- **Fluffy**: 2 coins per drop (loves soft items)
- **Whiskers**: 3 coins per drop (loves boxes and hiding spots)
- **Shadow**: 5 coins per drop (loves beds and private spaces)
- **Mittens**: 4 coins per drop (loves scratchers and interactive items)

### Tips

- Total attractiveness affects spawn rate
- Hit rates are weighted probabilities (e.g., 10:2:5:3 = Fluffy has 50% chance)
- 1x1 items are easier to place but less attractive
- 2x2 items are harder to place but more attractive
- Balance cost with attractiveness and size
