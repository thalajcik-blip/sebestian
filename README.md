# Šebestián · S almárkou na cestách

[Spustit hru](https://thalajcik-blip.github.io/sebestian/) · [Prohlédnout postavu](https://thalajcik-blip.github.io/sebestian/postava.html)

First-person desktop walk through an imagined Moravian farmyard and village square.
The two first-person reflections are original fiction. The environment is not a surveyed reconstruction.

Run npm ci, then python3 -m http.server 8080 --bind 127.0.0.1 here.
Visit http://127.0.0.1:8080/ or add ?stats to log 90-frame windows.
WASD walks, Shift runs, mouse looks (drag if pointer lock is unavailable),
C cycles between follow camera (default), first person and overhead.
Run node sculpt.mjs to rebuild kubinek.glb. Keep mesh names intact for walker.js,
which animates the character at runtime using the distance covered each frame.
node tomas.mjs rebuilds tomas.glb the same way and node horse.mjs horse.glb, the
horse that horse.js gives bones and a coat. compress.mjs packs all three with
meshopt. Parts the game deforms stay bit-identical. Tomáš's head also keeps its
vertex order and colours, because the villagers are shaped from it at runtime.
E interacts with nearby objects. Hold E to turn the well crank. Escape pauses.
At the bench, E packs the accordion once the books are packed. F plays a song.
Touch controls offer separate buttons for these actions.
On touch screens the left stick moves the player, with a run at the outer
edge. Drag the scene to look around. The lower-right action button supports
both taps and holds. Use ?touch to preview the controls on desktop or
?harmonika to start by the accordion on the bench.

The supplied world.json and light.bin are ready to use. To regenerate both run
sh bake.sh with Node and Clang C++17. world.mjs exports the seeded architecture
to JSON and the tracer input. The CPU BVH intersects oriented boxes. A cosine
hemisphere estimator integrates sky and indirect sun with up to five diffuse
bounces, 768 paths per site. The RGBA8 file contains a 128×128 ground map,
four 48×12 façade maps and six 5×3×8 probe grids. Shading uses approximate
albedos in the bake. Trees, scatter, stone rings and small props are runtime
details and only cast real-time shadows. Changing the layout or sunlight
requires a rebake. UV and probe ranges are paired with the current layout.

Three r185 renders WebGL2 half-float targets. SSAO and light shafts are
screen-space approximations. The fog march samples probe lighting. Temporal
history is reset on movement. The well uses a planar reflector. The orchard uses curved, tapered branches and wind-driven individual leaves. Distant crowns use simpler geometry.
The UI and narration are in Czech.
The generated atlas and apple tree are original to this project.

?hdr requests experimental extended-range WebGPU presentation on HDR displays.
It copies half-float frames via CPU memory, so throughput may fall. SDR stays
available when the browser lacks the required capabilities.
