import { defineConfig } from 'vite'

// Cache the engine separately from the smaller, frequently edited shaders.
export default defineConfig({
  base: './',
  build: {
    license: { fileName: 'licenses/dependencies.md' },
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three[\\/]build[\\/]three\.core\.js$/ },
            { name: 'three-renderer', test: /three[\\/]build[\\/]three\.module\.js$/ },
          ],
        },
      },
    },
  },
})
