# Slime Soccer

A fun, physics-based two-player slime soccer game built with HTML5 Canvas and JavaScript.

## Features

- Two-player local multiplayer
- Physics-based gameplay with gravity and realistic collisions
- Smooth animations and colorful graphics
- Score tracking with win conditions
- Simple keyboard controls

## How to Play

1. Open `index.html` in your web browser
2. Press **SPACE** to start the game
3. First player to score 5 goals wins!

### Controls

**Player 1 (Blue Slime - Left Side):**
- **A** - Move left
- **D** - Move right
- **W** - Jump

**Player 2 (Red Slime - Right Side):**
- **Arrow Left** - Move left
- **Arrow Right** - Move right
- **Arrow Up** - Jump

### Rules

- Hit the golden ball into your opponent's side to score
- The net in the middle divides the playing field
- Players cannot cross to the opponent's side
- First to 5 goals wins the match
- Press **SPACE** to restart after a game

## Technical Details

- Built with vanilla JavaScript
- Uses HTML5 Canvas for rendering
- Implements custom physics engine with:
  - Gravity and friction
  - Elastic collisions
  - Momentum transfer
  - Bounce and dampening effects

## Game Mechanics

- **Slime Movement**: Slimes move with momentum-based physics
- **Ball Physics**: The ball bounces realistically and responds to slime collisions
- **Collision Detection**: Circle-to-circle collision detection with proper angle calculations
- **Scoring**: Ball crossing into the goal area on the ground scores a point

## Browser Compatibility

Works in all modern browsers that support HTML5 Canvas:
- Chrome
- Firefox
- Safari
- Edge

## Development

The game consists of three files:
- `index.html` - Game structure and UI
- `game.js` - Game logic, physics, and rendering
- `README.md` - This file

To modify or extend the game, edit the constants at the top of `game.js`:
- `GRAVITY` - Affects fall speed
- `JUMP_POWER` - Jump height
- `MOVE_SPEED` - Horizontal movement speed
- `MAX_SCORE` - Points needed to win
- `SLIME_RADIUS` - Slime size
- `BALL_RADIUS` - Ball size

## License

Free to use and modify.

Enjoy playing Slime Soccer!
