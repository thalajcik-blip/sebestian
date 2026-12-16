set -eu
node world.mjs
clang++ -O3 -std=c++17 -pthread bake.cpp -o tracer
./tracer < bake.in > light.bin
