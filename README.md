# Zombie Dance Party: Three.js TSL Masking + Rapier Physics

Reveal the zombie world hiding behind your Three.js scene. ✨👻✨ In this Halloween build, we hook up WebGPU + TSL compositing + Rapier physics to make a mouse / physics-driven mask that peels back your base scene and shows a dancing zombie party underneath. You’ll set up 3 scenes, render the “hidden” one to a target, mix it by alpha, and leave with a reusable TSL masking template.

Please consider supporting me over on Patreon: patreon.com/RobotBobby

[YouTube]:(https://youtu.be/v8yIcfBeZQQ)

![image](./masking-shot.png)

## Features
- **Three.js**: Uses the WebGPU renderer for better performance.
- **Orbit Controls**: Allows user interaction via mouse movement.
- **Hemisphere Lighting**: Adds a basic lighting setup.
- **Background Sprites**: Uses `getLayer.js` to add background sprite effects.

## Installation
Ensure you have a local development server (such as `live-server` or `http-server`) to serve your files.

```sh
# Clone the repository
git clone https://github.com/bobbyroe/threejs-webgpu-template.git
cd threejs-webgpu-template
```

## Usage
Run a local server to serve the project:

```sh
npx http-server
```
or fire up Live Server

Then open `http://localhost:8080` (or the appropriate URL) in your browser.


## Dependencies
- [Three.js](https://threejs.org/) (WebGPU Renderer, Orbit Controls)
- Node.js (optional, for serving files locally)

## Development
Modify `main.js` to experiment with different Three.js objects, materials, or effects.

## License
This project is licensed under the MIT License. Feel free to modify and distribute.

